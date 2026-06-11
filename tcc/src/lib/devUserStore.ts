// -------------- DEVELOPMENT --------------
// This file is only imported when USE_LOCAL_AUTH=true.
// It must NEVER be imported in production paths.

export type DevUserStatus = 'unconfirmed' | 'confirmed';

export interface DevUser {
  sub: string;
  email: string;
  password: string; // plaintext — dev only
  firstname: string;
  lastname: string;
  role: 'admin' | 'parent';
  status: DevUserStatus;
  phoneNumber: string;
}

// In-memory map keyed by lowercased email.
const store = new Map<string, DevUser>();

// Seed users — pre-confirmed, immediately loginable.
// Password: Password123!
const SEED_USERS: DevUser[] = [
  {
    sub: 'dev-admin-0000-0000-000000000001',
    email: 'admin@dev.local',
    password: 'Password123!',
    firstname: 'Dev',
    lastname: 'Admin',
    role: 'admin',
    status: 'confirmed',
    phoneNumber: '+60000000001',
  },
  {
    sub: 'dev-parent-0000-0000-000000000002',
    email: 'parent@dev.local',
    password: 'Password123!',
    firstname: 'Dev',
    lastname: 'Parent',
    role: 'parent',
    status: 'confirmed',
    phoneNumber: '+60000000002',
  },
];

for (const u of SEED_USERS) {
  store.set(u.email, u);
}

export function devStoreGet(email: string): DevUser | undefined {
  return store.get(email.toLowerCase());
}

export function devStoreHas(email: string): boolean {
  return store.has(email.toLowerCase());
}

export function devStoreCreate(user: Omit<DevUser, 'sub' | 'status'>): DevUser {
  const sub = `dev-user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const newUser: DevUser = {
    ...user,
    sub,
    status: 'unconfirmed',
    email: user.email.toLowerCase(),
  };
  store.set(newUser.email, newUser);
  return newUser;
}

export function devStoreConfirm(email: string): boolean {
  const user = store.get(email.toLowerCase());
  if (!user) return false;
  user.status = 'confirmed';
  return true;
}
// -------------- DEVELOPMENT --------------
