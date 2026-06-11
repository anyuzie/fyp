'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { GoogleMap, DirectionsRenderer, useJsApiLoader } from '@react-google-maps/api';
import { BRAND } from '@/src/styles/brand';
import { type RouteOption } from '@/src/components/features/simulator/InsightsPanel';
import { createSharedRoute } from '@/src/lib/api/sharedRoutes';

// ---------------------------------------------------------------------------
// CONSTANTS
// ---------------------------------------------------------------------------
const MAP_CONTAINER_STYLE = { width: '100%', height: '100%' };
const SG_CENTER = { lat: 1.3521, lng: 103.8198 };
const LIBRARIES: 'places'[] = ['places'];

const ROUTE_COLORS = {
  mine: BRAND.greenDark,
};

const EMISSIONS_FACTOR: Record<string, number> = {
  WALKING: 0,
  BICYCLING: 0,
  BUS: 73,
  SUBWAY: 14,
  TRAM: 14,
  HEAVY_RAIL: 14,
  COMMUTER_TRAIN: 14,
  TRANSIT: 14,
  DRIVING_ICE: 173,
  DRIVING_HYBRID: 134,
  DRIVING_EV: 61,
};

const DURATION_WEIGHT = 0.45;
const EMISSIONS_WEIGHT = 0.55;

const MODE_META: Record<string, { label: string; googleMode: string }> = {
  SUBWAY: { label: 'MRT', googleMode: 'TRANSIT' },
  TRAM: { label: 'LRT', googleMode: 'TRANSIT' },
  BUS: { label: 'Bus', googleMode: 'TRANSIT' },
  DRIVING_ICE: { label: 'Petrol Car', googleMode: 'DRIVING' },
  DRIVING_HYBRID: { label: 'Hybrid Car', googleMode: 'DRIVING' },
  DRIVING_EV: { label: 'EV', googleMode: 'DRIVING' },
  BICYCLING: { label: 'Cycle', googleMode: 'BICYCLING' },
  WALKING: { label: 'Walk', googleMode: 'WALKING' },
};

const MODES: { key: string; label: string }[] = [
  { key: 'SUBWAY', label: 'MRT' },
  { key: 'TRAM', label: 'LRT' },
  { key: 'BUS', label: 'Bus' },
  { key: 'DRIVING_ICE', label: 'Drive' },
  { key: 'BICYCLING', label: 'Cycle' },
  { key: 'WALKING', label: 'Walk' },
];

const CAR_MODES: { key: string; label: string }[] = [
  { key: 'DRIVING_ICE', label: 'Petrol' },
  { key: 'DRIVING_HYBRID', label: 'Hybrid' },
  { key: 'DRIVING_EV', label: 'EV' },
];

const DRIVING_MODES = new Set(['DRIVING_ICE', 'DRIVING_HYBRID', 'DRIVING_EV']);

interface RouteLeg {
  id: string;
  mode: string;
  from: string;
  to: string;
  distanceKm?: number;
  durationMin?: number;
  emissions?: number;
  resolved?: boolean;
}

export interface SharedRoute {
  emissionsG: number;
  distanceKm: number;
  primaryMode: string;
  allModes: string[];
}

export type RouteLabel = 'fastest' | 'optimal' | 'eco' | 'alternative';

const ROUTE_LABEL_META: Record<RouteLabel, { short: string; color: string }> = {
  fastest: { short: 'Fastest', color: '#7c3aed' },
  optimal: { short: 'Optimal', color: '#0284c7' },
  eco: { short: 'Eco-friendly', color: BRAND.greenSolid },
  alternative: { short: 'Alternative', color: BRAND.muted },
};

const directionsCache = new Map<string, google.maps.DirectionsResult>();
function cacheKey(from: string, to: string, mode: string) {
  return `${from.trim().toLowerCase()}|${to.trim().toLowerCase()}|${mode}`;
}

// ---------------------------------------------------------------------------
// GLOBAL KEYFRAMES
// ---------------------------------------------------------------------------
const KEYFRAMES = `
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes emissionsCountIn {
  from { opacity: 0; transform: scale(0.92); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.55; }
}

/* Mobile Responsiveness */
@media (max-width: 768px) {
  .ecomap-sidebar {
    width: 100% !important;
    min-width: 100% !important;
    border-right: none !important;
    border-bottom: 1px solid #e5e7eb !important;
  }
  .ecomap-recommended {
    flex-direction: column !important;
  }
  .ecomap-emissions {
    width: 100% !important;
    border-right: none !important;
    border-bottom: 1px solid #e5e7eb !important;
  }
  .ecomap-find-routes {
    flex-direction: column !important;
  }
  .ecomap-find-routes > div {
    width: 100% !important;
  }
  .ecomap-find-routes > button {
    width: 100% !important;
    margin-top: 4px;
  }
  .ecomap-route-expanded {
    flex-direction: column !important;
    gap: 16px !important;
  }
  .ecomap-route-expanded-steps {
    flex: none !important;
    width: 100% !important;
    margin-bottom: 12px;
  }
  .ecomap-route-card-top {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 8px;
  }
  .ecomap-route-card-metrics {
    width: 100%;
    margin-left: 0 !important;
    justify-content: space-between;
  }
}
`;

function useInjectKeyframes() {
  useEffect(() => {
    if (document.getElementById('ecomap-keyframes')) return;
    const el = document.createElement('style');
    el.id = 'ecomap-keyframes';
    el.textContent = KEYFRAMES;
    document.head.appendChild(el);
  }, []);
}

// ---------------------------------------------------------------------------
// ANIMATED INPUT
// ---------------------------------------------------------------------------
function AnimatedInput({
  placeholder,
  value,
  onChange,
  onKeyDown,
  onFocus,
  autoComplete,
  style,
}: {
  placeholder: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  autoComplete?: string;
  style?: React.CSSProperties;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      autoComplete={autoComplete}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={() => setFocused(false)}
      style={{
        ...style,
        outline: 'none',
        boxShadow: focused ? `0 0 0 3px ${BRAND.green}33` : 'none',
        borderColor: focused ? BRAND.green : (style?.borderColor ?? BRAND.border),
        transition: 'box-shadow 0.18s ease, border-color 0.18s ease',
      }}
    />
  );
}

// ---------------------------------------------------------------------------
// PLACES AUTOCOMPLETE
// ---------------------------------------------------------------------------
interface PlacesAutocompleteProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  inputStyle?: React.CSSProperties;
  isLoaded?: boolean;
}
interface PlaceSuggestion {
  placePrediction: {
    placeId: string;
    text: { text: string };
    structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } };
  };
}

function PlacesAutocomplete({
  placeholder,
  value,
  onChange,
  inputStyle,
  isLoaded,
}: PlacesAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [inputValue, setInputValue] = useState(value);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);
  useEffect(() => {
    if (isLoaded && typeof google !== 'undefined' && google.maps?.places)
      sessionTokenRef.current = new google.maps.places.AutocompleteSessionToken();
  }, [isLoaded]);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchSuggestions = useCallback(
    async (query: string) => {
      if (!isLoaded || query.length < 3) {
        setSuggestions([]);
        setShowDropdown(false);
        return;
      }
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { AutocompleteSuggestion } = (await google.maps.importLibrary('places')) as any;
        const { suggestions: results } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: query,
          sessionToken: sessionTokenRef.current,
          includedRegionCodes: ['sg'],
        });
        setSuggestions(results ?? []);
        setShowDropdown((results ?? []).length > 0);
      } catch {
        setSuggestions([]);
        setShowDropdown(false);
      }
    },
    [isLoaded],
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setInputValue(v);
    onChange(v);
    setActiveIndex(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(v), 300);
  };
  const handleSelect = (s: PlaceSuggestion) => {
    const text = s.placePrediction.text.text;
    setInputValue(text);
    onChange(text);
    setSuggestions([]);
    setShowDropdown(false);
    setActiveIndex(-1);
    if (typeof google !== 'undefined' && google.maps?.places)
      sessionTokenRef.current = new google.maps.places.AutocompleteSessionToken();
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || !suggestions.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', flex: 1 }}>
      <AnimatedInput
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
        autoComplete="off"
        style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }}
      />
      {showDropdown && suggestions.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            background: BRAND.bg,
            border: `1px solid ${BRAND.border}`,
            borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
            zIndex: 9999,
            overflow: 'hidden',
            animation: 'fadeSlideUp 0.15s ease',
          }}
        >
          {suggestions.map((s, i) => {
            const pred = s.placePrediction;
            const main = pred?.structuredFormat?.mainText?.text ?? pred?.text?.text ?? '';
            const secondary = pred?.structuredFormat?.secondaryText?.text ?? '';
            return (
              <div
                key={pred.placeId}
                onMouseDown={() => handleSelect(s)}
                style={{
                  padding: '9px 12px',
                  cursor: 'pointer',
                  background: i === activeIndex ? BRAND.greenSoft : 'transparent',
                  borderBottom: i < suggestions.length - 1 ? `1px solid ${BRAND.border}` : 'none',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={() => setActiveIndex(i)}
                onMouseLeave={() => setActiveIndex(-1)}
              >
                <div style={{ fontSize: 12, fontWeight: 600, color: BRAND.text, lineHeight: 1.3 }}>
                  {main}
                </div>
                {secondary && (
                  <div style={{ fontSize: 11, color: BRAND.muted, marginTop: 1 }}>{secondary}</div>
                )}
              </div>
            );
          })}
          <div
            style={{
              padding: '4px 10px',
              fontSize: 10,
              color: BRAND.muted,
              background: BRAND.surface,
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            powered by Google
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------
type ParsedStep = {
  instructions: string;
  travel_mode: string;
  distance_km: number;
  duration_min: number;
  emissionFactor: number;
  stepEmissions: number;
  stepCalories: number;
  lineName?: string;
  headsign?: string;
  departStop?: string;
  arrivalStop?: string;
};
type RecommendedRoute = {
  route: google.maps.DirectionsRoute;
  googleRouteIndex: number;
  steps: ParsedStep[];
  duration: number;
  emissions: number;
  calories: number;
  score?: number;
  labels: RouteLabel[];
};

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------
function modeShortLabel(m: string) {
  if (m === 'WALKING') return 'Walk';
  if (m === 'BUS') return 'Bus';
  if (m === 'TRAM') return 'LRT';
  if (['SUBWAY', 'HEAVY_RAIL', 'COMMUTER_TRAIN'].includes(m)) return 'MRT';
  if (m === 'BICYCLING') return 'Cycle';
  if (DRIVING_MODES.has(m)) return 'Drive';
  return 'Bus';
}

function processRoutes(
  candidates: Omit<RecommendedRoute, 'labels' | 'score'>[],
  userRoute: { duration: number; emissions: number } | null,
) {
  const uniqueCandidates: typeof candidates = [];
  const seen = new Set<string>();
  for (const c of candidates) {
    const key = `${Math.round(c.duration)}|${Math.round(c.emissions)}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueCandidates.push(c);
    }
  }

  const items: {
    id: string | number;
    duration: number;
    emissions: number;
    isUser: boolean;
    penalty: number;
    score: number;
    labels: RouteLabel[];
  }[] = [];

  if (userRoute && (userRoute.duration > 0 || userRoute.emissions > 0)) {
    const isUserActive = userRoute.emissions === 0;
    const penalty = isUserActive && userRoute.duration > 20 ? 10000 : 0;
    items.push({
      id: 'user',
      duration: userRoute.duration,
      emissions: userRoute.emissions,
      isUser: true,
      penalty,
      score: 0,
      labels: [],
    });
  }

  uniqueCandidates.forEach((c, idx) => {
    const isActiveOnly = c.steps.every(
      (s) => s.travel_mode === 'WALKING' || s.travel_mode === 'BICYCLING',
    );
    const penalty = isActiveOnly && c.duration > 20 ? 10000 : 0;
    items.push({
      id: idx,
      duration: c.duration,
      emissions: c.emissions,
      isUser: false,
      penalty,
      score: 0,
      labels: [],
    });
  });

  if (items.length > 0) {
    const maxD = Math.max(...items.map((r) => r.duration), 1);
    const maxE = Math.max(...items.map((r) => r.emissions), 1);

    items.forEach((r) => {
      r.score = (r.duration / maxD) * DURATION_WEIGHT + (r.emissions / maxE) * EMISSIONS_WEIGHT;
    });

    const byDuration = [...items].sort((a, b) => a.duration - b.duration);
    const byEmissions = [...items].sort(
      (a, b) => a.emissions + a.penalty - (b.emissions + b.penalty),
    );
    const byScore = [...items].sort((a, b) => a.score + a.penalty - (b.score + b.penalty));

    const fastest = byDuration[0];
    const eco = byEmissions[0];
    const optimal = byScore[0];

    items.forEach((item) => {
      if (item.duration === fastest.duration) item.labels.push('fastest');
      if (item.emissions + item.penalty === eco.emissions + eco.penalty) {
        if (!item.labels.includes('eco')) item.labels.push('eco');
      }
      if (item.score + item.penalty === optimal.score + optimal.penalty) {
        if (!item.labels.includes('optimal')) item.labels.push('optimal');
      }
    });
  }

  const userItem = items.find((i) => i.isUser);
  const _userLabels = userItem ? userItem.labels : [];

  const finalCandidates: RecommendedRoute[] = uniqueCandidates.map((c, idx) => {
    const item = items.find((i) => i.id === idx)!;
    if (item.labels.length === 0) item.labels.push('alternative');
    return { ...c, score: item.score, labels: item.labels };
  });

  const winners = finalCandidates.filter((r) => r.labels.some((l) => l !== 'alternative'));
  const alternatives = finalCandidates.filter((r) => r.labels.includes('alternative'));
  return {
    routes: [...winners, ...alternatives].slice(0, 3).sort((a, b) => a.duration - b.duration),
    userLabels: _userLabels,
  };
}

function matchCurrentRoute(
  currentDuration: number,
  currentEmissions: number,
  routes: RecommendedRoute[],
): RecommendedRoute | null {
  if (currentDuration <= 0 && currentEmissions <= 0) return null;
  for (const r of routes) {
    if (r.labels.includes('alternative') && r.labels.length === 1) continue;
    const durationClose =
      currentDuration <= 0 ||
      Math.abs(r.duration - currentDuration) / Math.max(r.duration, 1) <= 0.1;
    const emissionsClose =
      currentEmissions <= 0 ||
      Math.abs(r.emissions - currentEmissions) / Math.max(r.emissions, 1) <= 0.1;
    if (durationClose && emissionsClose) return r;
  }
  return null;
}

// ---------------------------------------------------------------------------
// ANALOGY CARDS
// ---------------------------------------------------------------------------
const ANALOGY_HOVER_COLOR = BRAND.greenHover;
const ANALOGY_HOVER_BG = BRAND.surface;
const ANALOGY_HOVER_BORDER = BRAND.greenSubtle;
const ANALOGY_HOVER_SHADOW = BRAND.greenSoft;

function getAnalogies(emissionsG: number) {
  const perYear = emissionsG * 365;
  const perDay = emissionsG;

  // 1g CO₂ ≈ 0.005 full phone charges (i.e. 100g = 0.5 charges)
  const chargesDay = perDay * 0.005;
  const chargesYear = perYear * 0.005;

  // 1g CO₂ ≈ 9 seconds of aircon
  const airconSecDay = perDay * 9;
  const airconSecYear = perYear * 9;

  const fmtCharges = (c: number) => {
    if (c < 0.1) return '<0.1';
    if (c < 10) return c.toFixed(1);
    return Math.round(c).toLocaleString();
  };

  const fmtAircon = (seconds: number) => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const mins = seconds / 60;
    if (mins < 60) return `${Math.round(mins)} min`;
    const hrs = mins / 60;
    if (hrs < 24) return `${hrs.toFixed(1)}h`;
    return `${Math.round(hrs / 24)}d`;
  };

  return [
    {
      icon: '❄️',
      label: 'Air-con running time',
      day: fmtAircon(airconSecDay),
      year: fmtAircon(airconSecYear),
      unit: '',
    },
    {
      icon: '🔋',
      label: 'Phone charges',
      day: fmtCharges(chargesDay),
      year: fmtCharges(chargesYear),
      unit: 'charges',
    },
  ];
}

function AnalogyCards({ emissionsG }: { emissionsG: number }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const analogies = getAnalogies(emissionsG);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
      {analogies.map((a, i) => (
        <div
          key={i}
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
          style={{
            borderRadius: 8,
            border: `1px solid ${hovered === i ? ANALOGY_HOVER_BORDER : BRAND.border}`,
            background: hovered === i ? ANALOGY_HOVER_BG : BRAND.surface,
            padding: '10px 12px',
            cursor: 'default',
            transition: 'all 0.18s ease',
            boxShadow:
              hovered === i
                ? `0 0 0 3px ${ANALOGY_HOVER_SHADOW}, 0 4px 12px rgba(0,0,0,0.06)`
                : 'none',
            transform: hovered === i ? 'translateY(-2px)' : 'translateY(0)',
          }}
        >
          <div style={{ fontSize: 18, marginBottom: 6 }}>{a.icon}</div>
          <div style={{ fontSize: 11, color: BRAND.muted, marginBottom: 6, lineHeight: 1.3 }}>
            {a.label}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 3 }}>
            <span
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: hovered === i ? ANALOGY_HOVER_COLOR : BRAND.text,
                letterSpacing: '-0.4px',
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
                transition: 'color 0.18s',
              }}
            >
              {a.day}
            </span>
            <span style={{ fontSize: 10, color: BRAND.muted }}>{a.unit} / day</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: hovered === i ? ANALOGY_HOVER_COLOR : BRAND.text,
                letterSpacing: '-0.4px',
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
                transition: 'color 0.18s',
              }}
            >
              {a.year}
            </span>
            <span style={{ fontSize: 10, color: BRAND.muted }}>{a.unit} / year</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ROUTE LABEL BADGE
// ---------------------------------------------------------------------------
function RouteLabelBadge({ label }: { label: RouteLabel }) {
  const meta = ROUTE_LABEL_META[label];
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 600,
        color: meta.color,
        background: `${meta.color}18`,
        padding: '2px 8px',
        borderRadius: 20,
        border: `1px solid ${meta.color}44`,
        whiteSpace: 'nowrap' as const,
        letterSpacing: '0.01em',
      }}
    >
      {meta.short}
    </span>
  );
}

// ---------------------------------------------------------------------------
// STEP CHAIN
// ---------------------------------------------------------------------------
function StepChain({ steps, route }: { steps: ParsedStep[]; route: google.maps.DirectionsRoute }) {
  const filtered = steps.filter((s) => !(s.travel_mode === 'WALKING' && s.distance_km < 0.1));
  if (!filtered.length) return null;
  type Token = { kind: 'stop'; name: string } | { kind: 'mode'; label: string } | { kind: 'arrow' };
  const tokens: Token[] = [];
  const originName = filtered[0].departStop ?? route.legs?.[0]?.start_address ?? '';
  tokens.push({ kind: 'stop', name: originName });
  filtered.forEach((s, i) => {
    const modeLabel = s.lineName
      ? `${modeShortLabel(s.travel_mode)} ${s.lineName}`
      : modeShortLabel(s.travel_mode);
    const toStop =
      s.arrivalStop ??
      s.headsign ??
      (i === filtered.length - 1
        ? (route.legs?.[0]?.end_address ?? '')
        : (filtered[i + 1]?.departStop ?? ''));
    tokens.push({ kind: 'arrow' });
    tokens.push({ kind: 'mode', label: modeLabel });
    tokens.push({ kind: 'arrow' });
    if (toStop) tokens.push({ kind: 'stop', name: toStop });
  });
  if (tokens[tokens.length - 1].kind !== 'stop') {
    const end = route.legs?.[0]?.end_address ?? '';
    if (end) tokens.push({ kind: 'stop', name: end });
  }
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap' as const,
        gap: 2,
        marginTop: 8,
        rowGap: 4,
      }}
    >
      {tokens.map((t, i) => {
        if (t.kind === 'arrow')
          return (
            <span key={i} style={{ fontSize: 11, color: BRAND.muted, flexShrink: 0 }}>
              →
            </span>
          );
        if (t.kind === 'stop')
          return (
            <span
              key={i}
              style={{
                fontSize: 11,
                color: BRAND.text,
                fontWeight: 500,
                whiteSpace: 'nowrap' as const,
              }}
            >
              {t.name}
            </span>
          );
        return (
          <span
            key={i}
            style={{
              fontSize: 11,
              padding: '1px 7px',
              borderRadius: 20,
              background: BRAND.surface,
              color: BRAND.muted,
              fontWeight: 600,
              border: `1px solid ${BRAND.border}`,
              whiteSpace: 'nowrap' as const,
              flexShrink: 0,
            }}
          >
            {t.label}
          </span>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// VERTICAL STEPS
// ---------------------------------------------------------------------------
function VerticalSteps({
  steps,
  route,
}: {
  steps: ParsedStep[];
  route: google.maps.DirectionsRoute;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);
  const filtered = steps.filter((s) => !(s.travel_mode === 'WALKING' && s.distance_km < 0.08));
  type VStep = { durationMin: number; modeLabel: string; toStop: string };
  const vsteps: VStep[] = [];
  const startName = filtered[0]?.departStop ?? route.legs?.[0]?.start_address ?? '';
  filtered.forEach((s, i) => {
    const modeLabel = s.lineName
      ? `${modeShortLabel(s.travel_mode)} ${s.lineName}`
      : modeShortLabel(s.travel_mode);
    const toStop =
      s.arrivalStop ??
      s.headsign ??
      (i === filtered.length - 1
        ? (route.legs?.[0]?.end_address ?? '')
        : (filtered[i + 1]?.departStop ?? ''));
    vsteps.push({ durationMin: s.duration_min, modeLabel, toStop });
  });
  const TRACK = '#cbd5e1';
  return (
    <div style={{ display: 'flex', flexDirection: 'column' as const }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(6px)',
          transition: 'opacity 0.3s ease, transform 0.3s ease',
        }}
      >
        <div style={{ width: 56, flexShrink: 0 }} />
        <div style={{ width: 24, flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              border: `2px solid ${BRAND.muted}`,
              background: BRAND.bg,
            }}
          />
        </div>
        <div style={{ flex: 1, fontSize: 13, fontWeight: 700, color: BRAND.text, paddingLeft: 10 }}>
          {startName}
        </div>
      </div>
      {vsteps.map((vs, i) => (
        <div
          key={i}
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(6px)',
            transition: `opacity 0.3s ease ${(i + 1) * 80}ms, transform 0.3s ease ${(i + 1) * 80}ms`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'stretch', minHeight: 48 }}>
            <div
              style={{
                width: 56,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingRight: 10,
                fontSize: 11,
                color: BRAND.muted,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {Math.round(vs.durationMin)} min
            </div>
            <div
              style={{
                width: 24,
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column' as const,
                alignItems: 'center',
                paddingTop: 4,
                paddingBottom: 4,
              }}
            >
              <div style={{ width: 1.5, flex: 1, background: TRACK }} />
              <svg
                width="10"
                height="7"
                viewBox="0 0 10 7"
                fill="none"
                style={{ flexShrink: 0, marginTop: -1 }}
              >
                <path
                  d="M1 1 L5 6 L9 1"
                  stroke={TRACK}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', paddingLeft: 10 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: BRAND.muted,
                  background: BRAND.surface,
                  border: `1px solid ${BRAND.border}`,
                  borderRadius: 20,
                  padding: '2px 9px',
                  whiteSpace: 'nowrap' as const,
                }}
              >
                {vs.modeLabel}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 56, flexShrink: 0 }} />
            <div style={{ width: 24, flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
              {i === vsteps.length - 1 ? (
                <svg width="12" height="16" viewBox="0 0 12 16" style={{ flexShrink: 0 }}>
                  <path
                    d="M6 0C2.69 0 0 2.69 0 6c0 4.5 6 10 6 10s6-5.5 6-10c0-3.31-2.69-6-6-6z"
                    fill="#e53e3e"
                  />
                  <circle cx="6" cy="6" r="2" fill="#fff" />
                </svg>
              ) : (
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: TRACK,
                    border: `1.5px solid ${BRAND.muted}`,
                  }}
                />
              )}
            </div>
            <div
              style={{
                flex: 1,
                fontSize: 13,
                fontWeight: i === vsteps.length - 1 ? 700 : 500,
                color: BRAND.text,
                paddingLeft: 10,
                lineHeight: 1.35,
              }}
            >
              {vs.toStop}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// EMISSIONS PANEL
// ---------------------------------------------------------------------------
function EmissionsPanel({
  emissionsG,
  calories = 0,
  durationMin,
  width = 270,
  userLabels = [],
}: {
  emissionsG: number;
  calories?: number;
  durationMin?: number;
  width?: number;
  userLabels?: RouteLabel[];
}) {
  return (
    <div
      className="ecomap-emissions"
      style={{
        width,
        flexShrink: 0,
        borderRight: `1px solid ${BRAND.border}`,
        padding: '20px 22px',
        display: 'flex',
        flexDirection: 'column' as const,
        animation: 'emissionsCountIn 0.4s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: 3,
            background: ROUTE_COLORS.mine,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: BRAND.muted,
            letterSpacing: '0.05em',
            textTransform: 'uppercase' as const,
          }}
        >
          Your current route
        </span>
      </div>
      {userLabels.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
            {userLabels
              .filter((l) => l !== 'alternative')
              .map((l) => (
                <RouteLabelBadge key={l} label={l} />
              ))}
          </div>
        </div>
      )}
      {emissionsG === 0 && calories > 0 ? (
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: BRAND.text,
              letterSpacing: '-1px',
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1,
            }}
          >
            {Math.round(calories)}
            <span style={{ fontSize: 13, fontWeight: 500, color: BRAND.muted, marginLeft: 4 }}>
              cal burned 🔥
            </span>
          </div>
          <div style={{ marginTop: 10, fontSize: 12, color: BRAND.muted, lineHeight: 1.4 }}>
            Getting a great workout and your emissions are zero!
          </div>
        </div>
      ) : (
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: BRAND.text,
              letterSpacing: '-1px',
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1,
            }}
          >
            {emissionsG}g
            <span style={{ fontSize: 12, fontWeight: 500, color: BRAND.muted, marginLeft: 4 }}>
              CO₂ / trip
            </span>
          </div>
          <AnalogyCards emissionsG={emissionsG} />
        </div>
      )}
      {durationMin !== undefined && durationMin > 0 && (
        <div
          style={{
            marginTop: 12,
            paddingTop: 12,
            borderTop: `1px solid ${BRAND.border}`,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600, color: BRAND.text }}>
            ⏱️ {Math.round(durationMin)} min
          </span>
          <span style={{ fontSize: 11, color: BRAND.muted }}>total time</span>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ROUTE CARD
// ---------------------------------------------------------------------------
function RouteCard({
  r,
  index,
  isHovered,
  onClick,
  onEnter,
  onLeave,
}: {
  r: RecommendedRoute;
  index: number;
  isHovered: boolean;
  onClick: () => void;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), index * 70);
    return () => clearTimeout(t);
  }, [index]);
  const color = ROUTE_LABEL_META[r.labels[0]].color;
  return (
    <div
      onClick={onClick}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        cursor: 'pointer',
        borderRadius: 10,
        padding: '12px 14px',
        border: `1px solid ${isHovered ? color : BRAND.border}`,
        background: isHovered ? `${color}0d` : BRAND.bg,
        transition: 'all 0.18s ease',
        transform: mounted
          ? isHovered
            ? 'translateY(-1px)'
            : 'translateY(0)'
          : 'translateX(-8px)',
        opacity: mounted ? 1 : 0,
        boxShadow: isHovered ? `0 4px 16px ${color}22` : 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap' as const,
          gap: 4,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            minWidth: 0,
            flex: 1,
            flexWrap: 'wrap' as const,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 3,
              background: color,
              flexShrink: 0,
              transition: 'transform 0.15s',
              transform: isHovered ? 'scale(1.25)' : 'scale(1)',
            }}
          />
          <strong style={{ fontSize: 13, marginRight: 2, flexShrink: 0 }}>Route {index + 1}</strong>
          {r.labels.map((l) => (
            <RouteLabelBadge key={l} label={l} />
          ))}
        </div>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: 8 }}
        >
          <span style={{ fontSize: 12, color: BRAND.muted, fontVariantNumeric: 'tabular-nums' }}>
            {Math.round(r.duration)} min
          </span>
          <span
            style={{ fontSize: 12, fontWeight: 700, color, fontVariantNumeric: 'tabular-nums' }}
          >
            {r.emissions > 0 ? `${r.emissions}g CO₂` : `${Math.round(r.calories)} cal 🔥`}
          </span>
          <span
            style={{
              fontSize: 13,
              color: BRAND.muted,
              transition: 'transform 0.15s',
              transform: isHovered ? 'translateX(2px)' : 'translateX(0)',
              display: 'inline-block',
            }}
          >
            ›
          </span>
        </div>
      </div>
      <StepChain steps={r.steps} route={r.route} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// SIDEBAR
// ---------------------------------------------------------------------------
function MyRouteSidebar({
  legs,
  onUpdate,
  onRemove,
  onAdd,
  onComputeAll,
  loading,
  isLoaded,
}: {
  legs: RouteLeg[];
  onUpdate: (id: string, u: Partial<RouteLeg>) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
  onComputeAll: () => void;
  loading: boolean;
  isLoaded: boolean;
  resolvedLegs: RouteLeg[];
}) {
  const [collapsed, setCollapsed] = useState(false);
  const canCompute = legs.every((l) => l.from && l.to);
  const legInputStyle: React.CSSProperties = {
    width: '100%',
    padding: '7px 10px',
    borderRadius: 8,
    fontSize: 12,
    border: `1px solid ${BRAND.border}`,
    color: BRAND.text,
    background: BRAND.surface,
    boxSizing: 'border-box' as const,
  };

  return (
    <div
      className="ecomap-sidebar"
      style={{
        width: collapsed ? 40 : 320,
        minWidth: collapsed ? 40 : 320,
        background: BRAND.bg,
        borderRight: `1px solid ${BRAND.border}`,
        display: 'flex',
        flexDirection: 'column' as const,
        transition: 'width 0.22s ease, min-width 0.22s ease',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <div
        onClick={() => setCollapsed((v) => !v)}
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          flexShrink: 0,
          borderBottom: `1px solid ${BRAND.border}`,
          minHeight: 41,
          userSelect: 'none',
        }}
      >
        {!collapsed && (
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase' as const,
              color: BRAND.text,
              whiteSpace: 'nowrap' as const,
            }}
          >
            My Current Route
          </span>
        )}
        <span
          style={{
            fontSize: 16,
            color: BRAND.muted,
            lineHeight: 1,
            marginLeft: collapsed ? 'auto' : 0,
            marginRight: collapsed ? 'auto' : 0,
            display: 'inline-block',
            transform: collapsed ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.22s ease',
          }}
        >
          ‹
        </span>
      </div>

      {!collapsed && (
        <div
          style={{
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column' as const,
            overflowY: 'auto' as const,
            flex: 1,
            gap: 14,
          }}
        >
          {legs.map((leg, i) => {
            const isDriving = DRIVING_MODES.has(leg.mode);
            return (
              <div key={leg.id} style={{ animation: 'fadeSlideUp 0.25s ease' }}>
                {/* Primary mode buttons */}
                <div
                  style={{
                    display: 'flex',
                    gap: 3,
                    marginBottom: isDriving ? 6 : 10,
                    flexWrap: 'wrap' as const,
                  }}
                >
                  {MODES.map((m) => {
                    const active = m.key === 'DRIVING_ICE' ? isDriving : leg.mode === m.key;
                    return (
                      <button
                        key={m.key}
                        onClick={() => {
                          const newMode = m.key === 'DRIVING_ICE' && isDriving ? leg.mode : m.key;
                          onUpdate(leg.id, {
                            mode: newMode,
                            resolved: false,
                            distanceKm: undefined,
                            emissions: undefined,
                          });
                        }}
                        style={{
                          flex: '1 1 auto',
                          padding: '4px 2px',
                          borderRadius: 5,
                          fontSize: 10,
                          fontWeight: 500,
                          cursor: 'pointer',
                          border: `1px solid ${active ? BRAND.greenDark : BRAND.border}`,
                          background: active ? BRAND.greenDark : 'transparent',
                          color: active ? '#fff' : BRAND.muted,
                          transition: 'all 0.14s ease',
                          transform: active ? 'scale(1.04)' : 'scale(1)',
                          boxShadow: active ? `0 2px 8px ${BRAND.greenDark}44` : 'none',
                          whiteSpace: 'nowrap' as const,
                          minWidth: 34,
                        }}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                {/* Car type sub-picker */}
                {isDriving && (
                  <div style={{ display: 'flex', gap: 3, marginBottom: 10 }}>
                    {CAR_MODES.map((c) => {
                      const active = leg.mode === c.key;
                      return (
                        <button
                          key={c.key}
                          onClick={() =>
                            onUpdate(leg.id, {
                              mode: c.key,
                              resolved: false,
                              distanceKm: undefined,
                              emissions: undefined,
                            })
                          }
                          style={{
                            flex: '1 1 auto',
                            padding: '3px 2px',
                            borderRadius: 5,
                            fontSize: 10,
                            fontWeight: 500,
                            cursor: 'pointer',
                            border: `1px solid ${active ? BRAND.green : BRAND.border}`,
                            background: active ? `${BRAND.green}22` : BRAND.surface,
                            color: active ? BRAND.greenDark : BRAND.muted,
                            transition: 'all 0.14s ease',
                            whiteSpace: 'nowrap' as const,
                          }}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, alignItems: 'stretch' }}>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column' as const,
                      alignItems: 'center',
                      paddingTop: 10,
                      paddingBottom: 10,
                      flexShrink: 0,
                      width: 18,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14">
                      <circle
                        cx="7"
                        cy="7"
                        r="5"
                        fill="none"
                        stroke={BRAND.muted}
                        strokeWidth="2"
                      />
                    </svg>
                    <div
                      style={{
                        flex: 1,
                        borderLeft: `2px dashed ${BRAND.border}`,
                        margin: '4px 0',
                        minHeight: 18,
                      }}
                    />
                    <svg width="14" height="18" viewBox="0 0 14 18">
                      <path
                        d="M7 0C3.13 0 0 3.13 0 7c0 5.25 7 11 7 11s7-5.75 7-11c0-3.87-3.13-7-7-7z"
                        fill="#e53e3e"
                      />
                      <circle cx="7" cy="7" r="2.5" fill="#fff" />
                    </svg>
                  </div>
                  <div
                    style={{ flex: 1, display: 'flex', flexDirection: 'column' as const, gap: 6 }}
                  >
                    <PlacesAutocomplete
                      placeholder={i === 0 ? 'Your location' : `Stop ${i + 1} origin`}
                      value={leg.from}
                      onChange={(v) => onUpdate(leg.id, { from: v, resolved: false })}
                      inputStyle={legInputStyle}
                      isLoaded={isLoaded}
                    />
                    <PlacesAutocomplete
                      placeholder={
                        i === legs.length - 1 ? 'Destination' : `Stop ${i + 1} destination`
                      }
                      value={leg.to}
                      onChange={(v) => onUpdate(leg.id, { to: v, resolved: false })}
                      inputStyle={legInputStyle}
                      isLoaded={isLoaded}
                    />
                  </div>
                  {legs.length > 1 && (
                    <button
                      onClick={() => onRemove(leg.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: BRAND.muted,
                        fontSize: 16,
                        lineHeight: 1,
                        padding: '0 2px',
                        alignSelf: 'center',
                        flexShrink: 0,
                        transition: 'color 0.14s, transform 0.14s',
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.color = '#e53e3e';
                        (e.currentTarget as HTMLElement).style.transform = 'scale(1.2)';
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.color = BRAND.muted;
                        (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 8, marginTop: 4 }}>
            <button
              onClick={onAdd}
              style={{
                padding: '7px',
                borderRadius: 6,
                fontSize: 11,
                fontWeight: 500,
                border: `1px dashed ${BRAND.border}`,
                background: 'transparent',
                color: BRAND.muted,
                cursor: 'pointer',
                transition: 'border-color 0.14s, color 0.14s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = BRAND.green;
                (e.currentTarget as HTMLElement).style.color = BRAND.greenDark;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = BRAND.border;
                (e.currentTarget as HTMLElement).style.color = BRAND.muted;
              }}
            >
              + Add Stop
            </button>
            <button
              onClick={onComputeAll}
              disabled={loading || !canCompute}
              style={{
                padding: '10px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                border: 'none',
                background: canCompute && !loading ? BRAND.green : BRAND.border,
                color: canCompute && !loading ? '#fff' : BRAND.muted,
                cursor: canCompute && !loading ? 'pointer' : 'not-allowed',
                transition: 'all 0.15s',
                animation: loading ? 'pulse 1.2s ease infinite' : 'none',
                transform: 'scale(1)',
              }}
              onMouseDown={(e) => {
                if (canCompute && !loading)
                  (e.currentTarget as HTMLElement).style.transform = 'scale(0.97)';
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
              }}
            >
              {loading ? 'Computing…' : 'Compute my emissions'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// RECOMMENDED PANEL
// ---------------------------------------------------------------------------
function RecommendedPanel({
  routesData,
  expandedIndex,
  onExpand,
  onBack,
  activeMapRoute,
  onHover,
  currentEmissionsTotal,
  currentCaloriesTotal,
  currentDurationTotal,
  onShare,
  shared,
  userLabels,
}: {
  routesData: RecommendedRoute[];
  expandedIndex: number | null;
  onExpand: (i: number) => void;
  onBack: () => void;
  activeMapRoute: number | null;
  onHover: (i: number | null) => void;
  currentEmissionsTotal: number;
  currentCaloriesTotal: number;
  currentDurationTotal: number;
  onShare: () => void;
  shared: boolean;
  userLabels: RouteLabel[];
}) {
  const matchedRoute = matchCurrentRoute(currentDurationTotal, currentEmissionsTotal, routesData);
  const visibleRoutes = matchedRoute ? routesData.filter((r) => r !== matchedRoute) : routesData;

  if (expandedIndex !== null && routesData[expandedIndex]) {
    const r = routesData[expandedIndex];
    const saving = currentEmissionsTotal > 0 ? currentEmissionsTotal - r.emissions : null;
    const color = ROUTE_LABEL_META[r.labels[0]].color;
    return (
      <div
        className="ecomap-recommended"
        style={{ display: 'flex', animation: 'fadeSlideUp 0.2s ease' }}
      >
        {(currentEmissionsTotal > 0 || currentDurationTotal > 0) && (
          <EmissionsPanel
            emissionsG={currentEmissionsTotal}
            calories={currentCaloriesTotal}
            durationMin={currentDurationTotal}
            width={270}
            userLabels={userLabels}
          />
        )}
        <div style={{ flex: 1, padding: '20px 24px', overflowY: 'auto' as const }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <button
              onClick={onBack}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 7,
                fontSize: 12,
                fontWeight: 500,
                border: `1px solid ${BRAND.border}`,
                background: BRAND.surface,
                color: BRAND.muted,
                cursor: 'pointer',
                transition: 'all 0.14s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = BRAND.border;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = BRAND.surface;
              }}
            >
              ← All routes
            </button>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' as const }}
            >
              <div
                style={{ width: 10, height: 10, borderRadius: 3, background: color, flexShrink: 0 }}
              />
              {r.labels.map((l) => (
                <RouteLabelBadge key={l} label={l} />
              ))}
            </div>
            <span style={{ fontSize: 12, color: BRAND.muted, marginLeft: 'auto' as const }}>
              {Math.round(r.duration)} min
            </span>
          </div>
          <div
            className="ecomap-route-expanded"
            style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}
          >
            <div className="ecomap-route-expanded-steps" style={{ flex: '0 0 220px' }}>
              <VerticalSteps steps={r.steps} route={r.route} />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' as const, gap: 14 }}>
              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: BRAND.muted,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase' as const,
                    marginBottom: 6,
                  }}
                >
                  {r.labels.map((l) => ROUTE_LABEL_META[l].short).join(' & ')} route{' '}
                  {r.emissions === 0 && r.calories > 0 ? 'benefits' : 'emissions'}
                </div>
                {r.emissions === 0 && r.calories > 0 ? (
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 700,
                      color,
                      letterSpacing: '-1px',
                      fontVariantNumeric: 'tabular-nums',
                      lineHeight: 1,
                    }}
                  >
                    {Math.round(r.calories)}{' '}
                    <span
                      style={{ fontSize: 13, fontWeight: 500, color: BRAND.muted, marginLeft: 4 }}
                    >
                      cal burned 🔥
                    </span>
                  </div>
                ) : (
                  <>
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 700,
                        color,
                        letterSpacing: '-1px',
                        fontVariantNumeric: 'tabular-nums',
                        lineHeight: 1,
                      }}
                    >
                      {r.emissions}g{' '}
                      <span
                        style={{ fontSize: 13, fontWeight: 500, color: BRAND.muted, marginLeft: 4 }}
                      >
                        CO₂ / trip
                      </span>
                    </div>
                    <AnalogyCards emissionsG={r.emissions} />
                  </>
                )}
              </div>
              {saving !== null && saving > 0 && (
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: 8,
                    background: BRAND.greenSoft,
                    border: `1px solid ${BRAND.green}`,
                    animation: 'fadeSlideUp 0.3s ease 0.15s both',
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: BRAND.muted,
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase' as const,
                      marginBottom: 4,
                    }}
                  >
                    vs your current route
                  </div>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 700,
                      color: BRAND.greenDark,
                      letterSpacing: '-0.5px',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {saving}g CO₂{' '}
                    <span style={{ fontSize: 12, fontWeight: 500, color: BRAND.muted }}>
                      ({Math.round((saving / currentEmissionsTotal) * 100)}% less)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ecomap-recommended" style={{ display: 'flex' }}>
      {(currentEmissionsTotal > 0 || currentCaloriesTotal > 0) && (
        <EmissionsPanel
          emissionsG={currentEmissionsTotal}
          calories={currentCaloriesTotal}
          durationMin={currentDurationTotal}
          width={270}
          userLabels={userLabels}
        />
      )}
      <div style={{ flex: 1, padding: '20px 24px' }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase' as const,
            color: BRAND.muted,
            marginBottom: 12,
          }}
        >
          {userLabels.some((l) => l !== 'alternative')
            ? `Recommended routes — your route is already the ${userLabels
                .filter((l) => l !== 'alternative')
                .map((l) => ROUTE_LABEL_META[l].short.toLowerCase())
                .join(' & ')}`
            : 'Recommended Routes'}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 8 }}>
          {visibleRoutes.map((r, index) => (
            <RouteCard
              key={r.googleRouteIndex}
              r={r}
              index={index}
              isHovered={activeMapRoute === routesData.indexOf(r)}
              onClick={() => onExpand(routesData.indexOf(r))}
              onEnter={() => onHover(routesData.indexOf(r))}
              onLeave={() => onHover(null)}
            />
          ))}
        </div>
        {(currentEmissionsTotal > 0 || currentCaloriesTotal > 0) && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${BRAND.border}` }}>
            {shared ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 16px',
                  borderRadius: 8,
                  background: BRAND.greenSoft,
                  border: `1px solid ${BRAND.green}`,
                  fontSize: 13,
                  color: BRAND.greenDark,
                  fontWeight: 500,
                }}
              >
                <span style={{ fontSize: 16 }}>✓</span> Route shared! Your data is now in the
                comparison below.
              </div>
            ) : (
              <button
                onClick={onShare}
                style={{
                  width: '100%',
                  padding: '11px 16px',
                  borderRadius: 8,
                  border: `1px solid ${BRAND.green}`,
                  background: 'transparent',
                  color: BRAND.greenDark,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  transition: 'all 0.18s',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = BRAND.greenSoft;
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
                  (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 12px ${BRAND.green}33`;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                  (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                }}
                onMouseDown={(e) => {
                  (e.currentTarget as HTMLElement).style.transform = 'scale(0.98)';
                }}
                onMouseUp={(e) => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
                }}
              >
                <span>↗</span> Share your route with us
              </button>
            )}
            <p
              style={{
                margin: '6px 0 0',
                fontSize: 11,
                color: BRAND.muted,
                textAlign: 'center' as const,
              }}
            >
              Help us build a real picture of student commutes in Singapore
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------
export function EcoMap({
  onRoutesChange,
  onShareRoute,
}: {
  onRoutesChange?: (routes: RouteOption[]) => void;
  onShareRoute?: (route: SharedRoute) => void;
}) {
  useInjectKeyframes();

  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [recommendedResult, setRecommendedResult] = useState<google.maps.DirectionsResult | null>(
    null,
  );
  const [routesData, setRoutesData] = useState<RecommendedRoute[]>([]);
  const [userLabels, setUserLabels] = useState<RouteLabel[]>([]);
  const [activeMapRoute, setActiveMapRoute] = useState<'mine' | number | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedRouteIndex, setExpandedRouteIndex] = useState<number | null>(null);
  const [shared, setShared] = useState(false);
  const [hoverRoute, setHoverRoute] = useState<number | null>(null);
  const [currentLegs, setCurrentLegs] = useState<RouteLeg[]>([
    { id: 'leg-0', mode: 'SUBWAY', from: '', to: '' },
  ]);
  const [currentDirections, setCurrentDirections] = useState<google.maps.DirectionsResult[]>([]);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    libraries: LIBRARIES,
  });

  const parseSteps = useCallback((route: google.maps.DirectionsRoute): ParsedStep[] => {
    return (route.legs?.[0]?.steps ?? []).map((step) => {
      let vehicleType: string = step.travel_mode;
      let lineName: string | undefined, headsign: string | undefined;
      let departStop: string | undefined, arrivalStop: string | undefined;
      if (vehicleType === 'TRANSIT' && step.transit) {
        vehicleType = step.transit.line?.vehicle?.type ?? 'TRANSIT';
        lineName = step.transit.line?.short_name ?? step.transit.line?.name ?? undefined;
        headsign = step.transit.headsign ?? undefined;
        departStop = step.transit.departure_stop?.name ?? undefined;
        arrivalStop = step.transit.arrival_stop?.name ?? undefined;
      }
      const distance_km = (step.distance?.value ?? 0) / 1000;
      const emissionFactor = EMISSIONS_FACTOR[vehicleType] ?? EMISSIONS_FACTOR.TRANSIT;
      const stepCalories =
        vehicleType === 'WALKING'
          ? distance_km * 65
          : vehicleType === 'BICYCLING'
            ? distance_km * 25
            : 0;
      return {
        instructions: step.instructions ?? '',
        travel_mode: vehicleType,
        distance_km,
        duration_min: (step.duration?.value ?? 0) / 60,
        emissionFactor,
        stepEmissions: Math.round(emissionFactor * distance_km),
        stepCalories,
        lineName,
        headsign,
        departStop,
        arrivalStop,
      };
    });
  }, []);

  const calcEmissions = useCallback(
    (steps: ParsedStep[]) => steps.reduce((a, s) => a + s.stepEmissions, 0),
    [],
  );

  const calculateRecommendedRoutes = useCallback((from: string, to: string) => {
    if (!from || !to) return;
    const key = cacheKey(from, to, 'TRANSIT');
    const processResult = (result: google.maps.DirectionsResult) => {
      setRecommendedResult(result);
    };
    if (directionsCache.has(key)) {
      processResult(directionsCache.get(key)!);
      return;
    }
    setLoading(true);
    new google.maps.DirectionsService().route(
      {
        origin: from,
        destination: to,
        travelMode: google.maps.TravelMode.TRANSIT,
        provideRouteAlternatives: true,
      },
      (result, status) => {
        setLoading(false);
        if (status === 'OK' && result) {
          directionsCache.set(key, result);
          processResult(result);
        }
      },
    );
  }, []);

  const updateLeg = useCallback(
    (id: string, updates: Partial<RouteLeg>) =>
      setCurrentLegs((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l))),
    [],
  );
  const removeLeg = useCallback(
    (id: string) => setCurrentLegs((prev) => prev.filter((l) => l.id !== id)),
    [],
  );
  const addLeg = useCallback(
    () =>
      setCurrentLegs((prev) => {
        const last = prev[prev.length - 1];
        return [...prev, { id: crypto.randomUUID(), mode: 'SUBWAY', from: last?.to ?? '', to: '' }];
      }),
    [],
  );

  const computeAll = useCallback(() => {
    if (!isLoaded) return;
    const legs = currentLegs.filter((l) => l.from.trim() && l.to.trim());
    if (!legs.length) return;
    setLoading(true);
    setRecommendedResult(null);
    setRoutesData([]);
    setExpandedRouteIndex(null);
    setCurrentDirections([]);
    let settled = 0;
    const newDirs: google.maps.DirectionsResult[] = new Array(legs.length);

    legs.forEach((leg, idx) => {
      const key = cacheKey(leg.from, leg.to, leg.mode);
      // Map driving sub-modes to DRIVING for Google API
      const googleMode = DRIVING_MODES.has(leg.mode)
        ? 'DRIVING'
        : (MODE_META[leg.mode]?.googleMode ?? 'DRIVING');

      const apply = (result: google.maps.DirectionsResult) => {
        const route = result.routes[0];
        const distanceKm = (route.legs?.[0]?.distance?.value ?? 0) / 1000;
        const durationMin = (route.legs?.[0]?.duration?.value ?? 0) / 60;
        console.log('Leg distance (km):', distanceKm); // 👈 print the distance for curr route
        updateLeg(leg.id, {
          distanceKm,
          durationMin,
          emissions: Math.round((EMISSIONS_FACTOR[leg.mode] ?? 0) * distanceKm),
          resolved: true,
        });
        newDirs[idx] = result;
      };

      const finish = () => {
        settled++;
        if (settled < legs.length) return;
        const validDirs = newDirs.filter(Boolean);
        setCurrentDirections(validDirs);
        setActiveMapRoute('mine');
        setLoading(false);
        setShared(false);
        const from = legs[0].from;
        const to = legs[legs.length - 1].to;
        setOrigin(from);
        setDestination(to);
        if (from && to) calculateRecommendedRoutes(from, to);
      };

      const transitModes: google.maps.TransitMode[] | undefined = (() => {
        if (leg.mode === 'SUBWAY')
          return [
            google.maps.TransitMode.SUBWAY,
            google.maps.TransitMode.TRAIN,
            google.maps.TransitMode.RAIL,
          ];
        if (leg.mode === 'TRAM') return [google.maps.TransitMode.TRAM];
        if (leg.mode === 'BUS') return [google.maps.TransitMode.BUS];
        return undefined;
      })();

      const request: google.maps.DirectionsRequest = {
        origin: leg.from,
        destination: leg.to,
        travelMode: google.maps.TravelMode[googleMode as keyof typeof google.maps.TravelMode],
      };
      if (transitModes && googleMode === 'TRANSIT')
        request.transitOptions = { modes: transitModes };

      if (directionsCache.has(key)) {
        apply(directionsCache.get(key)!);
        finish();
        return;
      }
      new google.maps.DirectionsService().route(request, (result, status) => {
        if (status === 'OK' && result) {
          directionsCache.set(key, result);
          apply(result);
        }
        finish();
      });
    });
  }, [isLoaded, currentLegs, updateLeg, calculateRecommendedRoutes]);

  const resolvedLegs = currentLegs.filter((l) => l.resolved);
  const currentEmissionsTotal = resolvedLegs.reduce((a, l) => a + (l.emissions ?? 0), 0);
  const currentDurationTotal = resolvedLegs.reduce((a, l) => a + (l.durationMin ?? 0), 0);
  const currentDistanceTotal = resolvedLegs.reduce((a, l) => a + (l.distanceKm ?? 0), 0);
  const currentCaloriesTotal = resolvedLegs.reduce((a, l) => {
    if (l.mode === 'WALKING') return a + (l.distanceKm ?? 0) * 65;
    if (l.mode === 'BICYCLING') return a + (l.distanceKm ?? 0) * 25;
    return a;
  }, 0);
  const primaryMode =
    resolvedLegs.length > 0
      ? resolvedLegs.reduce(
          (best, l) => ((l.emissions ?? 0) > (best.emissions ?? 0) ? l : best),
          resolvedLegs[0],
        ).mode
      : 'SUBWAY';

  useEffect(() => {
    if (!recommendedResult) {
      setRoutesData([]);
      setUserLabels([]);
      return;
    }
    const candidates = recommendedResult.routes.map((route, i) => {
      console.log(`Route ${i} distance (km):`, (route.legs?.[0]?.distance?.value ?? 0) / 1000); // 👈 print recc routes distance
      const steps = parseSteps(route);
      return {
        route,
        googleRouteIndex: i,
        steps,
        duration: (route.legs?.[0]?.duration?.value ?? 0) / 60,
        emissions: calcEmissions(steps),
        calories: steps.reduce((a, s) => a + s.stepCalories, 0),
      };
    });
    const userRouteContext =
      currentDurationTotal > 0 || currentEmissionsTotal > 0
        ? { duration: currentDurationTotal, emissions: currentEmissionsTotal }
        : null;
    const { routes, userLabels: ul } = processRoutes(candidates, userRouteContext);
    setRoutesData(routes);
    setUserLabels(ul);
  }, [recommendedResult, parseSteps, calcEmissions, currentDurationTotal, currentEmissionsTotal]);

  useEffect(() => {
    const routes: RouteOption[] = [];
    if (currentEmissionsTotal > 0 || currentCaloriesTotal > 0)
      routes.push({ label: 'My Route', emissionsG: currentEmissionsTotal, isCurrent: true });
    routesData.forEach((r, idx) => {
      routes.push({
        label: `Route ${idx + 1}`,
        emissionsG: r.emissions,
        isEco: r.labels.includes('eco'),
      });
    });
    if (routes.length > 0) onRoutesChange?.(routes);
  }, [currentEmissionsTotal, currentCaloriesTotal, routesData, onRoutesChange]);

  const handleShare = async () => {
    if (!onShareRoute || currentEmissionsTotal === 0) return;
    const modeMap: Record<string, string> = {
      DRIVING_ICE: 'Drive',
      DRIVING_HYBRID: 'Drive',
      DRIVING_EV: 'Drive',
      BICYCLING: 'Cycle',
      WALKING: 'Walk',
      BUS: 'Bus',
      SUBWAY: 'MRT',
      TRAM: 'LRT',
      HEAVY_RAIL: 'MRT',
      COMMUTER_TRAIN: 'MRT',
      TRANSIT: 'MRT',
    };
    const allModes = [...new Set(resolvedLegs.map((l) => modeMap[l.mode] ?? 'MRT'))];
    try {
      await createSharedRoute({
        distanceKm: currentDistanceTotal,
        emissionsG: currentEmissionsTotal,
        primaryMode,
      });
    } catch (e) {
      console.error('Failed to share route', e);
    }
    onShareRoute({
      emissionsG: currentEmissionsTotal,
      distanceKm: currentDistanceTotal,
      primaryMode,
      allModes,
    });
    setShared(true);
  };

  const handleExpand = (i: number) => {
    setExpandedRouteIndex(i);
    setActiveMapRoute(i);
  };
  const handleBack = () => {
    setExpandedRouteIndex(null);
    setActiveMapRoute('mine');
    setHoverRoute(null);
  };
  const mapHighlight: number | null =
    hoverRoute !== null ? hoverRoute : typeof activeMapRoute === 'number' ? activeMapRoute : null;

  const topInputStyle: React.CSSProperties = {
    flex: 1,
    minWidth: 160,
    padding: '9px 12px',
    borderRadius: 8,
    border: `1px solid ${BRAND.border}`,
    fontSize: 13,
    color: BRAND.text,
    background: BRAND.surface,
    width: '100%',
  };

  return (
    <div
      style={{
        fontFamily: "'Inter', 'DM Sans', 'Helvetica Neue', sans-serif",
        color: BRAND.text,
        width: '100%',
      }}
    >
      <div
        style={{
          background: BRAND.bg,
          borderRadius: 12,
          border: `1px solid ${BRAND.border}`,
          overflow: 'hidden',
          boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ padding: '20px 24px', borderBottom: `1px solid ${BRAND.border}` }}>
          <h2
            style={{
              margin: 0,
              fontSize: 16,
              fontWeight: 600,
              color: BRAND.text,
              letterSpacing: '-0.2px',
            }}
          >
            Eco Route Planner
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: BRAND.muted }}>
            Find the greenest way to get to school
          </p>
        </div>

        <div style={{ padding: '16px 24px', borderBottom: `1px solid ${BRAND.border}` }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.07em',
              textTransform: 'uppercase' as const,
              color: BRAND.muted,
              marginBottom: 8,
            }}
          >
            Find Routes
          </div>
          <div
            className="ecomap-find-routes"
            style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const, alignItems: 'flex-start' }}
          >
            <PlacesAutocomplete
              placeholder="From"
              value={origin}
              onChange={setOrigin}
              inputStyle={topInputStyle}
              isLoaded={isLoaded}
            />
            <PlacesAutocomplete
              placeholder="To"
              value={destination}
              onChange={setDestination}
              inputStyle={topInputStyle}
              isLoaded={isLoaded}
            />
            <button
              onClick={() => calculateRecommendedRoutes(origin, destination)}
              disabled={loading || !origin || !destination}
              style={{
                padding: '9px 20px',
                borderRadius: 8,
                border: 'none',
                background: !loading && origin && destination ? BRAND.green : BRAND.border,
                color: !loading && origin && destination ? '#fff' : BRAND.muted,
                fontSize: 13,
                fontWeight: 600,
                cursor: !loading && origin && destination ? 'pointer' : 'not-allowed',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap' as const,
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                if (origin && destination && !loading)
                  (e.currentTarget as HTMLElement).style.filter = 'brightness(1.07)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.filter = 'none';
              }}
              onMouseDown={(e) => {
                if (origin && destination && !loading)
                  (e.currentTarget as HTMLElement).style.transform = 'scale(0.97)';
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
              }}
            >
              {loading ? 'Searching…' : 'Find Routes'}
            </button>
          </div>
        </div>

        <div
          className="ecomap-main-container"
          style={{
            display: 'flex',
            flexWrap: 'wrap' as const,
            borderBottom: `1px solid ${BRAND.border}`,
          }}
        >
          <MyRouteSidebar
            legs={currentLegs}
            onUpdate={updateLeg}
            onRemove={removeLeg}
            onAdd={addLeg}
            onComputeAll={computeAll}
            loading={loading}
            isLoaded={isLoaded}
            resolvedLegs={resolvedLegs}
          />
          <div
            className="ecomap-map-wrapper"
            style={{ flex: '1 1 300px', position: 'relative', minWidth: 0, height: 400 }}
          >
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={MAP_CONTAINER_STYLE}
                center={SG_CENTER}
                zoom={12}
                options={{
                  mapTypeControlOptions: { style: google.maps.MapTypeControlStyle.DEFAULT },
                }}
              >
                {currentDirections.map((d, i) => (
                  <DirectionsRenderer
                    key={`mine-${i}`}
                    directions={d}
                    options={{
                      polylineOptions: {
                        strokeColor: ROUTE_COLORS.mine,
                        strokeWeight: mapHighlight !== null ? 8 : 6,
                        strokeOpacity: 1,
                        zIndex: 1,
                      },
                      suppressMarkers: i > 0,
                    }}
                  />
                ))}
                {mapHighlight !== null && recommendedResult && routesData[mapHighlight] && (
                  <DirectionsRenderer
                    key={`rec-${mapHighlight}`}
                    directions={recommendedResult}
                    routeIndex={routesData[mapHighlight].googleRouteIndex}
                    options={{
                      polylineOptions: {
                        strokeColor: ROUTE_LABEL_META[routesData[mapHighlight].labels[0]].color,
                        strokeWeight: 4,
                        strokeOpacity: 1,
                        zIndex: 2,
                      },
                      suppressMarkers: false,
                    }}
                  />
                )}
              </GoogleMap>
            ) : (
              <div
                style={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: BRAND.muted,
                  fontSize: 13,
                }}
              >
                Loading map…
              </div>
            )}
          </div>
        </div>

        {routesData.length > 0 && (
          <div
            style={{ borderTop: `1px solid ${BRAND.border}`, animation: 'fadeSlideUp 0.3s ease' }}
          >
            <RecommendedPanel
              routesData={routesData}
              expandedIndex={expandedRouteIndex}
              onExpand={handleExpand}
              onBack={handleBack}
              activeMapRoute={mapHighlight}
              onHover={setHoverRoute}
              currentEmissionsTotal={currentEmissionsTotal}
              currentCaloriesTotal={currentCaloriesTotal}
              currentDurationTotal={currentDurationTotal}
              onShare={handleShare}
              shared={shared}
              userLabels={userLabels}
            />
          </div>
        )}
      </div>
    </div>
  );
}
