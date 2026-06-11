const http = require('http');

const port = Number(process.env.PLAYWRIGHT_BACKEND_PORT || 4010);
const appBaseUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3100';

const schools = [
  {
    school_id: 1,
    school_name: 'ADMIRALTY PRIMARY SCHOOL',
    address: '11 WOODLANDS CIRCLE',
    mrt_desc: 'Admiralty Station',
    dgp_code: 'WOODLANDS',
    mainlevel_code: 'PRIMARY',
    nature_code: 'CO-ED SCHOOL',
    type_code: 'GOVERNMENT SCHOOL',
    zone_code: 'NORTH',
    status: null,
    logo_url: '/assets/schools/Admiralty Primary School.png',
  },
  {
    school_id: 2,
    school_name: 'ADMIRALTY SECONDARY SCHOOL',
    address: '31 WOODLANDS CRESCENT',
    mrt_desc: 'ADMIRALTY MRT',
    dgp_code: 'WOODLANDS',
    mainlevel_code: 'SECONDARY (S1-S5)',
    nature_code: 'CO-ED SCHOOL',
    type_code: 'GOVERNMENT SCHOOL',
    zone_code: 'NORTH',
    status: null,
    logo_url: '/assets/schools/Admiralty Secondary School.png',
  },
  {
    school_id: 3,
    school_name: 'AHMAD IBRAHIM PRIMARY SCHOOL',
    address: '10 YISHUN STREET 11',
    mrt_desc: 'Yishun',
    dgp_code: 'YISHUN',
    mainlevel_code: 'PRIMARY',
    nature_code: 'CO-ED SCHOOL',
    type_code: 'GOVERNMENT SCHOOL',
    zone_code: 'NORTH',
    status: null,
    logo_url: '/assets/schools/Ahmad Ibrahim Primary School.png',
  },
];

const usersByEmail = {
  'admin@test.com': {
    sub: 'admin-sub',
    user_id: 1,
    email: 'admin@test.com',
    password: 'Admin123!',
    first_name: 'Admin',
    last_name: 'User',
    full_name: 'Admin User',
    firstname: 'Admin',
    lastname: 'User',
    role: 'admin',
    status: 'active',
    school_id: null,
    phone_number: null,
    number_child: null,
    child_details: null,
    user_flags: { onboarding_completed: true },
  },
  'parent@test.com': {
    sub: 'parent-sub',
    user_id: 2,
    email: 'parent@test.com',
    password: 'Parent123!',
    first_name: 'Parent',
    last_name: 'User',
    full_name: 'Parent User',
    firstname: 'Parent',
    lastname: 'User',
    role: 'parent',
    status: 'active',
    school_id: null,
    phone_number: null,
    number_child: 1,
    child_details: [
      {
        id: 'child-1',
        school: 1,
        year: 'P3',
      },
    ],
    user_flags: { onboarding_completed: true },
  },
  'parent2@test.com': {
    sub: 'parent2-sub',
    user_id: 3,
    email: 'parent2@test.com',
    password: 'Parent123!',
    first_name: 'Other',
    last_name: 'Parent',
    full_name: 'Other Parent',
    firstname: 'Other',
    lastname: 'Parent',
    role: 'parent',
    status: 'active',
    school_id: null,
    phone_number: null,
    number_child: 1,
    child_details: [
      {
        id: 'child-2',
        school: 2,
        year: 'P4',
      },
    ],
    user_flags: { onboarding_completed: true },
  },
};

const tokensByEmail = {
  'admin@test.com': 'playwright-admin-token',
  'parent@test.com': 'playwright-parent-token',
  'parent2@test.com': 'playwright-parent2-token',
};

const surveys = [];
let nextSurveyId = 1;

function json(res, status, body, extraHeaders = {}) {
  res.writeHead(status, {
    'content-type': 'application/json',
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';

    req.on('data', (chunk) => {
      data += chunk;
    });

    req.on('end', () => {
      if (!data) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(data));
      } catch (err) {
        reject(err);
      }
    });

    req.on('error', reject);
  });
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};

  raw.split(';').forEach((part) => {
    const [key, ...rest] = part.trim().split('=');
    if (!key) return;
    out[key] = decodeURIComponent(rest.join('='));
  });

  return out;
}

function getUserFromCookie(req) {
  const cookies = parseCookies(req);
  const email = cookies.mock_auth_email;
  if (!email) return null;

  const user = usersByEmail[email];
  if (!user) return null;

  return { user };
}

function getUserFromAuthHeader(authHeader) {
  const token = String(authHeader || '').replace(/^Bearer\s+/i, '');

  if (token === 'playwright-admin-token') {
    const user = usersByEmail['admin@test.com'];
    return user ? { user } : null;
  }

  if (token === 'playwright-parent-token') {
    const user = usersByEmail['parent@test.com'];
    return user ? { user } : null;
  }

  if (token === 'playwright-parent2-token') {
    const user = usersByEmail['parent2@test.com'];
    return user ? { user } : null;
  }

  return null;
}

function getAuthUser(req) {
  const cookieUser = getUserFromCookie(req);
  if (cookieUser) return cookieUser;

  return getUserFromAuthHeader(req.headers.authorization);
}

function getParentSchoolIds(authUser) {
  const childDetails = authUser?.user?.child_details;
  if (!Array.isArray(childDetails)) return [];

  return childDetails.map((child) => Number(child.school)).filter((id) => Number.isFinite(id));
}

function toSessionResponse(user) {
  return {
    authenticated: true,
    existingUser: true,
    onboardingRequired: !user.user_flags?.onboarding_completed,
    user: {
      user_id: user.user_id,
      sub: user.sub,
      email: user.email,
      first_name: user.first_name ?? null,
      last_name: user.last_name ?? null,
      full_name: user.full_name ?? null,
      role: user.role,
      status: user.status,
      user_flags: user.user_flags || { onboarding_completed: true },
      school_id: user.school_id ?? null,
      phone_number: user.phone_number ?? null,
      number_child: user.number_child ?? null,
      child_details: user.child_details ?? null,
    },
  };
}

function toMeResponse(user) {
  return {
    user: {
      sub: user.sub,
      email: user.email,
      firstname: user.firstname ?? user.first_name ?? '',
      lastname: user.lastname ?? user.last_name ?? '',
      role: user.role,
      status: user.status,
      school_id: user.school_id ?? null,
    },
  };
}

function normalizePath(url) {
  return String(url || '').split('?')[0];
}

const server = http.createServer(async (req, res) => {
  try {
    const path = normalizePath(req.url);

    if (path === '/health') {
      return json(res, 200, { ok: true });
    }

    // -------------------------
    // Auth endpoints used by frontend
    // -------------------------

    if (path === '/api/auth/login' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const email = String(body.email || '')
        .trim()
        .toLowerCase();
      const password = String(body.password || '');

      const user = usersByEmail[email];
      if (!user || user.password !== password) {
        return json(res, 401, { message: 'Invalid email or password.' });
      }

      const token = tokensByEmail[email];
      const cookieParts = [
        `mock_auth_email=${encodeURIComponent(user.email)}; Path=/; HttpOnly; SameSite=Lax`,
      ];

      if (token) {
        // Mirror the cookies the app shell expects so authed layouts and /bff routes work.
        cookieParts.push(`idToken=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax`);
        cookieParts.push(
          `accessToken=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax`,
        );
      }

      return json(
        res,
        200,
        { message: 'Login successful' },
        {
          'set-cookie': cookieParts,
        },
      );
    }

    if (path === '/api/auth/logout' && req.method === 'POST') {
      return json(
        res,
        200,
        { message: 'Logout successful' },
        {
          'set-cookie': [
            'mock_auth_email=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
            'idToken=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
            'accessToken=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
          ],
        },
      );
    }

    if ((path === '/api/auth/session' || path === '/bff/auth/session') && req.method === 'GET') {
      const authUser = getAuthUser(req);
      if (!authUser) return json(res, 401, { message: 'Unauthenticated' });

      return json(res, 200, toSessionResponse(authUser.user));
    }

    if ((path === '/api/auth/me' || path === '/bff/auth/me') && req.method === 'GET') {
      const authUser = getAuthUser(req);
      if (!authUser) return json(res, 401, { message: 'Unauthenticated' });

      return json(res, 200, toMeResponse(authUser.user));
    }

    // -------------------------
    // Schools
    // -------------------------

    if (path === '/api/schools' && req.method === 'GET') {
      const authUser = getAuthUser(req);
      if (!authUser) return json(res, 401, { message: 'Unauthenticated' });

      return json(res, 200, schools);
    }

    // -------------------------
    // Surveys
    // -------------------------

    if (path === '/api/surveys' && req.method === 'POST') {
      const authUser = getAuthUser(req);
      if (!authUser) return json(res, 401, { message: 'Unauthenticated' });

      if (authUser.user.role !== 'admin') {
        return json(res, 403, { message: 'Forbidden' });
      }

      const body = await readJsonBody(req);

      const surveyType = body?.metadata?.isDirected === false ? 'PUBLIC' : 'AUTHENTICATED';

      const recipientIds = Array.isArray(body.recipients)
        ? body.recipients.map((id) => Number(id)).filter((id) => Number.isFinite(id))
        : [];

      const recipients = recipientIds
        .map((id) => {
          const school = schools.find((s) => s.school_id === id);
          if (!school) return null;

          return {
            school_id: school.school_id,
            school_name: school.school_name,
            logo_url: school.logo_url ?? null,
          };
        })
        .filter(Boolean);

      const newSurvey = {
        form_id: nextSurveyId++,
        share_token: `mock-share-token-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: String(body.title || ''),
        description: String(body.description || ''),
        source_template_id: null,
        survey_type: surveyType,
        status: body.status || 'draft',
        min_responses: Number(body.minResponse || 0),
        metadata: body.metadata || {},
        tags: Array.isArray(body.tags) ? body.tags : [],
        recipients,
        taker_school: null,
        school_logo: null,
        schema_json: body.schema_json || { pages: [] },
        created_by: authUser.user.user_id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        response_count: 0,
        is_starred: false,
        has_responded: false,
      };

      surveys.push(newSurvey);

      return json(res, 201, {
        newSurvey: { form_id: newSurvey.form_id },
        link: `${appBaseUrl}/surveys/respond/${newSurvey.share_token}`,
        message: 'Survey created successfully',
      });
    }

    if (path === '/api/surveys/parent' && req.method === 'GET') {
      const authUser = getAuthUser(req);
      if (!authUser) return json(res, 401, { message: 'Unauthenticated' });

      if (authUser.user.role !== 'parent') {
        return json(res, 403, { message: 'Forbidden' });
      }

      const parentSchoolIds = getParentSchoolIds(authUser);

      const visibleSurveys = surveys.filter((survey) => {
        if (survey.survey_type !== 'AUTHENTICATED') return false;
        if (!['open', 'ready'].includes(survey.status)) return false;

        const recipientSchoolIds = Array.isArray(survey.recipients)
          ? survey.recipients.map((r) => Number(r.school_id))
          : [];

        return recipientSchoolIds.some((id) => parentSchoolIds.includes(id));
      });

      return json(res, 200, visibleSurveys);
    }

    // Optional admin survey list route, useful after redirect to survey list page
    if (path === '/api/surveys' && req.method === 'GET') {
      const authUser = getAuthUser(req);
      if (!authUser) return json(res, 401, { message: 'Unauthenticated' });

      return json(res, 200, surveys);
    }

    return json(res, 404, { message: 'Not found' });
  } catch (err) {
    console.error('Mock backend error:', err);
    return json(res, 500, { message: 'Mock backend internal error' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Playwright mock backend listening on http://127.0.0.1:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
