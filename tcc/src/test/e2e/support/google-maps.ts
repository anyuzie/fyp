import type { Page } from '@playwright/test';

export async function mockGoogleMapsSdk(page: Page) {
  let googleRequestCount = 0;

  await page.route(/https:\/\/(maps\.googleapis\.com|maps\.gstatic\.com)\/.*/, async (route) => {
    googleRequestCount += 1;
    await route.fulfill({
      status: 204,
      body: '',
    });
  });

  await page.addInitScript(() => {
    const win = window as typeof window & {
      google?: {
        maps?: Record<string, unknown>;
      };
    };

    const noop = () => {};
    const event = {
      addListener: () => ({ remove: noop }),
      addListenerOnce: () => ({ remove: noop }),
      addDomListener: () => ({ remove: noop }),
      addDomListenerOnce: () => ({ remove: noop }),
      clearInstanceListeners: noop,
      clearListeners: noop,
      removeListener: (listener?: { remove?: () => void }) => listener?.remove?.(),
      trigger: noop,
    } as unknown as typeof google.maps.event;

    class MockMap {
      mapTypes = { set: noop };

      constructor(
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        _element: Element,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        _options?: Record<string, unknown>,
      ) {}

      setCenter = noop;
      setClickableIcons = noop;
      setHeading = noop;
      setMapTypeId = noop;
      setOptions = noop;
      setStreetView = noop;
      setTilt = noop;
      setZoom = noop;
      panTo = noop;
    }

    class MockDirectionsRenderer {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      constructor(_options?: Record<string, unknown>) {}

      setDirections = noop;
      setMap = noop;
      setOptions = noop;
      setPanel = noop;
      setRouteIndex = noop;
    }

    class AutocompleteSessionToken {}

    const routeProfiles = {
      SUBWAY: { distanceKm: 10, durationMin: 22 },
      TRAM: { distanceKm: 8, durationMin: 24 },
      BUS: { distanceKm: 9, durationMin: 28 },
      DRIVING: { distanceKm: 12, durationMin: 18 },
      BICYCLING: { distanceKm: 6, durationMin: 20 },
      WALKING: { distanceKm: 3, durationMin: 34 },
    } as const;

    const buildTransit = (
      type: 'SUBWAY' | 'TRAM' | 'BUS',
      distanceKm: number,
      durationMin: number,
    ) => ({
      instructions: `Take the ${type.toLowerCase()} route`,
      travel_mode: 'TRANSIT',
      distance: { value: distanceKm * 1000, text: `${distanceKm} km` },
      duration: { value: durationMin * 60, text: `${durationMin} mins` },
      transit: {
        line: {
          vehicle: { type },
          short_name: `${type}-Line`,
          name: `${type} Line`,
        },
        headsign: 'Admiralty Secondary School',
        departure_stop: { name: 'Start Stop' },
        arrival_stop: { name: 'End Stop' },
      },
    });

    const buildStep = (
      mode: 'SUBWAY' | 'TRAM' | 'BUS' | 'DRIVING' | 'BICYCLING' | 'WALKING',
      distanceKm: number,
      durationMin: number,
    ) => {
      if (mode === 'SUBWAY' || mode === 'TRAM' || mode === 'BUS') {
        return buildTransit(mode, distanceKm, durationMin);
      }

      return {
        instructions: `Travel by ${mode.toLowerCase()}`,
        travel_mode: mode,
        distance: { value: distanceKm * 1000, text: `${distanceKm} km` },
        duration: { value: durationMin * 60, text: `${durationMin} mins` },
      };
    };

    const buildRoute = (
      mode: 'SUBWAY' | 'TRAM' | 'BUS' | 'DRIVING' | 'BICYCLING' | 'WALKING',
      distanceKm: number,
      durationMin: number,
    ) => ({
      bounds: {},
      copyrights: 'Playwright Maps Mock',
      legs: [
        {
          start_address: 'Yishun MRT Station',
          end_address: 'Admiralty Secondary School',
          distance: { value: distanceKm * 1000, text: `${distanceKm} km` },
          duration: { value: durationMin * 60, text: `${durationMin} mins` },
          steps: [buildStep(mode, distanceKm, durationMin)],
        },
      ],
      overview_path: [],
      warnings: [],
      waypoint_order: [],
    });

    const routeAlternatives = [
      buildRoute('SUBWAY', 10, 22),
      buildRoute('TRAM', 8, 24),
      buildRoute('BUS', 9, 28),
    ];

    const inferMode = (request: {
      travelMode?: string;
      transitOptions?: { modes?: string[] };
      provideRouteAlternatives?: boolean;
    }) => {
      if (request.travelMode === 'TRANSIT') {
        const modes = request.transitOptions?.modes ?? [];
        if (modes.includes('TRAM')) return 'TRAM';
        if (modes.includes('BUS')) return 'BUS';
        return 'SUBWAY';
      }

      if (request.travelMode === 'BICYCLING') return 'BICYCLING';
      if (request.travelMode === 'WALKING') return 'WALKING';
      return 'DRIVING';
    };

    class MockDirectionsService {
      route(
        request: {
          travelMode?: string;
          transitOptions?: { modes?: string[] };
          provideRouteAlternatives?: boolean;
        },
        callback: (result: { routes: ReturnType<typeof buildRoute>[] }, status: string) => void,
      ) {
        let result;

        if (request.provideRouteAlternatives && request.travelMode === 'TRANSIT') {
          result = { routes: routeAlternatives };
        } else {
          const mode = inferMode(request);
          const profile = routeProfiles[mode];
          result = {
            routes: [buildRoute(mode, profile.distanceKm, profile.durationMin)],
          };
        }

        setTimeout(() => callback(result, 'OK'), 0);
      }
    }

    const AutocompleteSuggestion = {
      fetchAutocompleteSuggestions: async ({ input }: { input: string }) => ({
        suggestions:
          input.length >= 3
            ? [
                {
                  placePrediction: {
                    placeId: `mock-${input.toLowerCase().replace(/\s+/g, '-')}`,
                    text: { text: input },
                    structuredFormat: {
                      mainText: { text: input },
                      secondaryText: { text: 'Singapore' },
                    },
                  },
                },
              ]
            : [],
      }),
    };

    const mapsMock = {
      version: 'playwright-mock',
      event,
      importLibrary: async (name: string) => (name === 'places' ? { AutocompleteSuggestion } : {}),
      places: { AutocompleteSessionToken },
      Map: MockMap,
      DirectionsRenderer: MockDirectionsRenderer,
      DirectionsService: MockDirectionsService,
      MapTypeControlStyle: { DEFAULT: 'DEFAULT' },
      TravelMode: {
        TRANSIT: 'TRANSIT',
        DRIVING: 'DRIVING',
        BICYCLING: 'BICYCLING',
        WALKING: 'WALKING',
      },
      TransitMode: {
        SUBWAY: 'SUBWAY',
        TRAIN: 'TRAIN',
        RAIL: 'RAIL',
        TRAM: 'TRAM',
        BUS: 'BUS',
      },
    } as unknown as typeof google.maps;

    win.google = {
      maps: mapsMock,
    };
  });

  return {
    getGoogleRequestCount: () => googleRequestCount,
  };
}
