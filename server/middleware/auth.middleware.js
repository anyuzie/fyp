// middleware/auth.middleware.js
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import pool from '../config/postgres.js';

// --- CONFIGURATION ---
// const USE_MOCK_AUTH = false;

// Initialize the Verifier
let verifier;
if (process.env.COGNITO_USER_POOL_ID && process.env.COGNITO_CLIENT_ID) {
  verifier = CognitoJwtVerifier.create({
    userPoolId: process.env.COGNITO_USER_POOL_ID,
    tokenUse: 'id',
    clientId: process.env.COGNITO_CLIENT_ID,
  });
}

function mapCognitoGroupsToRole(groups = []) {
  if (groups.includes('TCCAdministrators')) return 'admin';
  if (groups.includes('Parents')) return 'parent';
  return null;
}

function extractToken(req) {
  let token = req.cookies?.idToken;

  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
  }

  return token || null;
}

function buildAuthPayload(payload) {
  const cognitoGroups = Array.isArray(payload['cognito:groups']) ? payload['cognito:groups'] : [];
  const cognitoRole = mapCognitoGroupsToRole(cognitoGroups);

  return {
    sub: payload.sub,
    email: payload.email ?? null,
    firstName: payload.given_name ?? null,
    lastName: payload.family_name ?? null,
    fullName: payload.name ?? null,
    phoneNumber: payload.phone_number ?? null,
    cognitoGroups,
    cognitoRole,
  };
}

// -------------- DEVELOPMENT --------------
function decodeMockToken(token) {
  try {
    const json = Buffer.from(token, 'base64url').toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function mapRoleToGroups(role) {
  if (role === 'admin') return ['TCCAdministrators'];
  if (role === 'parent') return ['Parents'];
  return [];
}

function buildDevAuthPayload(payload) {
  const cognitoGroups = mapRoleToGroups(payload.role);
  const cognitoRole = mapCognitoGroupsToRole(cognitoGroups);
  return {
    sub: payload.sub,
    email: payload.email ?? null,
    firstName: payload.firstname ?? null,
    lastName: payload.lastname ?? null,
    fullName: [payload.firstname, payload.lastname].filter(Boolean).join(' ') || null,
    phoneNumber: null,
    cognitoGroups,
    cognitoRole,
  };
}

function verifyMockToken(token) {
  const payload = decodeMockToken(token);
  if (!payload || payload.iss !== 'mock-cognito') return null;
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp && payload.exp < now) return null;
  return payload;
}
// -------------- DEVELOPMENT --------------

// REQUIRED auth
export const authenticateCognito = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({ error: 'No token provided', code: 'UNAUTHENTICATED' });
    }

    // -------------- DEVELOPMENT --------------
    if (process.env.USE_LOCAL_AUTH === 'true') {
      const payload = verifyMockToken(token);
      if (!payload) {
        return res
          .status(401)
          .json({ error: 'Invalid or expired mock token', code: 'INVALID_TOKEN' });
      }
      req.auth = buildDevAuthPayload(payload);
      console.log(
        '[DEV AUTH] mock token decoded for',
        payload.email,
        '| role:',
        req.auth.cognitoRole,
      );
      return next();
    }
    // -------------- DEVELOPMENT --------------

    if (!verifier) {
      throw new Error('Cognito verifier not initialized. Check env variables.');
    }

    const payload = await verifier.verify(token);

    const authPayload = buildAuthPayload(payload);
    req.auth = authPayload;

    console.log('[AUTH] cognito groups:', authPayload.cognitoGroups);
    console.log('[AUTH] mapped role:', authPayload.cognitoRole);

    next();
  } catch (err) {
    console.error('[AUTH] Cognito verification failed:', err.message);
    return res.status(401).json({ error: 'Invalid or expired token', code: 'INVALID_TOKEN' });
  }
};

// OPTIONAL auth
export const optionalAuthenticateCognito = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      req.auth = null;
      return next();
    }

    // -------------- DEVELOPMENT --------------
    if (process.env.USE_LOCAL_AUTH === 'true') {
      const payload = verifyMockToken(token);
      req.auth = payload ? buildDevAuthPayload(payload) : null;
      if (payload) console.log('[DEV AUTH] optional mock token decoded for', payload.email);
      return next();
    }
    // -------------- DEVELOPMENT --------------

    if (!verifier) {
      console.warn('[AUTH] Cognito verifier not initialized for optional auth.');
      req.auth = null;
      return next();
    }

    const payload = await verifier.verify(token);
    req.auth = buildAuthPayload(payload);

    console.log('[OPTIONAL AUTH] cognito groups:', payload['cognito:groups']);
    console.log('[OPTIONAL AUTH] mapped role:', req.auth.cognitoRole);

    return next();
  } catch (err) {
    console.warn('[OPTIONAL AUTH] Token invalid or expired, continuing as anonymous:', err.message);
    req.auth = null;
    return next();
  }
};

// REQUIRED app user
export const attachAppUser = async (req, res, next) => {
  try {
    if (!req.auth?.sub) {
      return res
        .status(401)
        .json({ error: 'Missing authenticated identity', code: 'INVALID_AUTH' });
    }

    const result = await pool.query(
      `
      SELECT *
      FROM users
      WHERE cognito_sub = $1
      `,
      [req.auth.sub],
    );

    req.user = result.rows[0] ?? null;
    next();
  } catch (err) {
    console.error('[AUTH] Failed to load app user:', err.message);
    return res.status(500).json({ error: 'Failed to load user profile' });
  }
};

// OPTIONAL app user
export const optionalAttachAppUser = async (req, res, next) => {
  try {
    if (!req.auth?.sub) {
      req.user = null;
      return next();
    }

    const result = await pool.query(
      `
      SELECT *
      FROM users
      WHERE cognito_sub = $1
      `,
      [req.auth.sub],
    );

    req.user = result.rows[0] ?? null;
    return next();
  } catch (err) {
    console.error('[AUTH] Failed to load optional app user:', err.message);
    req.user = null;
    return next();
  }
};

export const requireOnboardedUser = (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({
      error: 'Onboarding required',
      code: 'ONBOARDING_REQUIRED',
    });
  }

  if (!req.user.is_active) {
    return res.status(403).json({
      error: 'User is deactivated',
      code: 'USER_DEACTIVATED',
    });
  }

  if (!req.user.user_flags?.onboarding_completed) {
    return res.status(403).json({
      error: 'Onboarding incomplete',
      code: 'ONBOARDING_INCOMPLETE',
    });
  }

  next();
};
