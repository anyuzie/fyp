// src/lib/api/sharedRoutes.ts

const API_BASE_URL = '/bff';

export interface CreateSharedRoutePayload {
  distanceKm: number;
  emissionsG: number;
  primaryMode: string;
}

export interface SharedRouteRecord {
  id: number;
  distance_km: string; // postgres numeric comes as string sometimes, we may need to cast
  emissions_g: string; // postgres numeric comes as string
  mode: string;
  created_at: string;
}

export async function createSharedRoute(payload: CreateSharedRoutePayload) {
  const response = await fetch(`${API_BASE_URL}/shared-routes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to share route');
  }

  return response.json();
}

export async function getSharedRoutes(): Promise<SharedRouteRecord[]> {
  const response = await fetch(`${API_BASE_URL}/shared-routes`);

  if (!response.ok) {
    throw new Error('Failed to fetch shared routes');
  }

  return response.json();
}
