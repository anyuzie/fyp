// tests/user.controller.test.js
import UserController from '../controllers/user.controller.js';
import UserModel from '../models/user.model.js';

jest.mock('../models/user.model.js', () => ({
  findAll: jest.fn(),
  findActive: jest.fn(),
  findById: jest.fn(),
  findByEmail: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  deactivate: jest.fn(),
}));

// ─────────────────────────────────────────────
// Fixtures — shapes match actual DB schema
// ─────────────────────────────────────────────

const USER = {
  user_id: 1,
  school_id: 10,
  cognito_sub: 'abc-123-cognito',
  email: 'jane.doe@example.com',
  phone_number: '+6591234567',
  first_name: 'Jane',
  last_name: 'Doe',
  full_name: 'Jane Doe',
  role: 'parent',
  is_active: true,
  logo_url: null,
  number_child: 2,
  child_details: [
    { school: 10, level: 'Primary School' },
    { school: 10, level: 'Secondary School' },
  ],
  created_at: '2026-01-01T08:00:00.000Z',
  last_login: '2026-03-01T10:00:00.000Z',
  distinct_schools: ['10'],
};

const USER_2 = {
  ...USER,
  user_id: 2,
  email: 'john.smith@example.com',
  full_name: 'John Smith',
  role: 'school_staff',
  number_child: 0,
  child_details: [],
  distinct_schools: [],
};

/** findById returns a shaped object with user + distinctSchools */
const USER_BY_ID_RESULT = {
  user: {
    user_id: 1,
    school_id: 10,
    cognito_sub: 'abc-123-cognito',
    email: 'jane.doe@example.com',
    phone_number: '+6591234567',
    first_name: 'Jane',
    last_name: 'Doe',
    full_name: 'Jane Doe',
    role: 'parent',
    is_active: true,
    logo_url: null,
    number_child: 2,
    child_details: USER.child_details,
    created_at: '2026-01-01T08:00:00.000Z',
    last_login: '2026-03-01T10:00:00.000Z',
  },
  distinctSchools: [{ id: 10, name: 'Greenview Primary School' }],
};

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockReq = (overrides = {}) => ({
  params: {},
  query: {},
  body: {},
  user: { user_id: 1, email: 'jane.doe@example.com' },
  ...overrides,
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

// ─────────────────────────────────────────────
// getAll
// ─────────────────────────────────────────────
describe('getAll', () => {
  it('returns 200 with all users', async () => {
    UserModel.findAll.mockResolvedValue([USER, USER_2]);

    const req = mockReq();
    const res = mockRes();

    await UserController.getAll(req, res);

    expect(UserModel.findAll).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([USER, USER_2]);
  });

  it('returns 200 with an empty array when no users exist', async () => {
    UserModel.findAll.mockResolvedValue([]);

    const req = mockReq();
    const res = mockRes();

    await UserController.getAll(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
  });

  it('returns 500 on a model error', async () => {
    UserModel.findAll.mockRejectedValue(new Error('DB fail'));

    const req = mockReq();
    const res = mockRes();

    await UserController.getAll(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});

// ─────────────────────────────────────────────
// getActive
// ─────────────────────────────────────────────
describe('getActive', () => {
  it('returns 200 with only active users', async () => {
    UserModel.findActive.mockResolvedValue([USER]);

    const req = mockReq();
    const res = mockRes();

    await UserController.getActive(req, res);

    expect(UserModel.findActive).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([USER]);
  });

  it('returns 200 with empty array when no active users', async () => {
    UserModel.findActive.mockResolvedValue([]);

    const req = mockReq();
    const res = mockRes();

    await UserController.getActive(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
  });

  it('returns 500 on a model error', async () => {
    UserModel.findActive.mockRejectedValue(new Error('DB fail'));

    const req = mockReq();
    const res = mockRes();

    await UserController.getActive(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});

// ─────────────────────────────────────────────
// getById
// ─────────────────────────────────────────────
describe('getById', () => {
  it('returns 200 with the user and distinctSchools', async () => {
    UserModel.findById.mockResolvedValue(USER_BY_ID_RESULT);

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await UserController.getById(req, res);

    expect(UserModel.findById).toHaveBeenCalledWith('1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(USER_BY_ID_RESULT);
  });

  it('returns 404 when the user does not exist', async () => {
    UserModel.findById.mockResolvedValue(null);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await UserController.getById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
  });

  it('returns 500 on a model error', async () => {
    UserModel.findById.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await UserController.getById(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});

// ─────────────────────────────────────────────
// getByEmail
// ─────────────────────────────────────────────
describe('getByEmail', () => {
  it('returns 200 with the matching user', async () => {
    UserModel.findByEmail.mockResolvedValue(USER);

    const req = mockReq({ query: { email: 'jane.doe@example.com' } });
    const res = mockRes();

    await UserController.getByEmail(req, res);

    // controller lowercases + trims before calling model
    expect(UserModel.findByEmail).toHaveBeenCalledWith('jane.doe@example.com');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(USER);
  });

  it('trims and lowercases the email before querying', async () => {
    UserModel.findByEmail.mockResolvedValue(USER);

    const req = mockReq({ query: { email: '  JANE.DOE@EXAMPLE.COM  ' } });
    const res = mockRes();

    await UserController.getByEmail(req, res);

    expect(UserModel.findByEmail).toHaveBeenCalledWith('jane.doe@example.com');
  });

  it('returns 400 when email query param is missing', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await UserController.getByEmail(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'email is required' });
    expect(UserModel.findByEmail).not.toHaveBeenCalled();
  });

  it('returns 400 when email is an empty string', async () => {
    const req = mockReq({ query: { email: '   ' } });
    const res = mockRes();

    await UserController.getByEmail(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(UserModel.findByEmail).not.toHaveBeenCalled();
  });

  it('returns 404 when no user matches the email', async () => {
    UserModel.findByEmail.mockResolvedValue(null);

    const req = mockReq({ query: { email: 'ghost@example.com' } });
    const res = mockRes();

    await UserController.getByEmail(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
  });

  it('returns 500 on a model error', async () => {
    UserModel.findByEmail.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ query: { email: 'jane.doe@example.com' } });
    const res = mockRes();

    await UserController.getByEmail(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});

// ─────────────────────────────────────────────
// update
// ─────────────────────────────────────────────
describe('update', () => {
  const ALLOWED_FIELDS = {
    first_name: 'Janet',
    last_name: 'Doe',
    full_name: 'Janet Doe',
    phone_number: '+6598765432',
    number_child: 1,
    child_details: [{ school: 10, level: 'Primary School' }],
  };

  const filteredFields = {
    first_name: 'Janet',
    last_name: 'Doe',
    full_name: 'Janet Doe',
    phone_number: '+6598765432',
    number_child: 1,
    child_details: [{ school: 10, level: 'Primary School' }],
  };

  it('returns 200 with the updated user', async () => {
    const updatedUser = { ...USER, ...filteredFields };
    UserModel.update.mockResolvedValue(updatedUser);

    const req = mockReq({
      params: { id: 1 },
      body: ALLOWED_FIELDS,
    });
    const res = mockRes();

    await UserController.update(req, res);

    expect(UserModel.update).toHaveBeenCalledWith(1, filteredFields);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(updatedUser);
  });

  it('strips non-allowed fields from the body', async () => {
    UserModel.update.mockResolvedValue(USER);

    const req = mockReq({
      params: { id: '1' },
      body: {
        first_name: 'Janet',
        email: 'hacker@evil.com', // not in allowedUpdates
        role: 'admin', // not in allowedUpdates
        is_active: false, // not in allowedUpdates
      },
    });
    const res = mockRes();

    await UserController.update(req, res);

    const callArg = UserModel.update.mock.calls[0][1];
    expect(callArg.email).toBeUndefined();
    expect(callArg.role).toBeUndefined();
    expect(callArg.is_active).toBeUndefined();
    expect(callArg.first_name).toBe('Janet');
  });

  it('passes only defined fields — omits keys with undefined values', async () => {
    UserModel.update.mockResolvedValue(USER);

    const req = mockReq({
      params: { id: '1' },
      body: { first_name: 'Janet' }, // all other allowed fields absent
    });
    const res = mockRes();

    await UserController.update(req, res);

    const callArg = UserModel.update.mock.calls[0][1];
    expect(Object.keys(callArg)).toEqual(['first_name']);
  });
});

// ─────────────────────────────────────────────
// updateProfile
// ─────────────────────────────────────────────
describe('updateProfile', () => {
  it('returns 200 with the updated user', async () => {
    UserModel.update.mockResolvedValue({ ...USER, first_name: 'Jenny' });

    // req.user is populated by attachAppUser middleware with the full RDS user
    const req = mockReq({
      user: { user_id: 1, email: 'jane.doe@example.com' },
      body: { first_name: 'Jenny' },
    });
    const res = mockRes();

    await UserController.updateProfile(req, res);

    expect(UserModel.update).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ first_name: 'Jenny' }),
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ ...USER, first_name: 'Jenny' });
  });

  it('accepts child_details via the children alias', async () => {
    UserModel.update.mockResolvedValue(USER);

    const newChildren = [{ school: 10, level: 'Junior College' }];
    const req = mockReq({
      user: { user_id: 1, email: 'jane.doe@example.com' },
      body: { children: newChildren },
    });
    const res = mockRes();

    await UserController.updateProfile(req, res);

    expect(UserModel.update).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ child_details: newChildren }),
    );
  });

  it('prefers child_details over children when both are present', async () => {
    UserModel.update.mockResolvedValue(USER);

    const explicit = [{ school: 10, level: 'Primary School' }];
    const alias = [{ school: 10, level: 'Secondary School' }];

    const req = mockReq({
      user: { user_id: 1, email: 'jane.doe@example.com' },
      body: { child_details: explicit, children: alias },
    });
    const res = mockRes();

    await UserController.updateProfile(req, res);

    const callArg = UserModel.update.mock.calls[0][1];
    expect(callArg.child_details).toEqual(explicit);
  });

  it('returns 404 when req.user is missing', async () => {
    const req = mockReq({ user: undefined, body: {} });
    const res = mockRes();

    await UserController.updateProfile(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authenticated user not found in database.',
    });
    expect(UserModel.update).not.toHaveBeenCalled();
  });

  it('returns 500 when UserModel.update throws', async () => {
    UserModel.update.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({
      user: { user_id: 1, email: 'jane.doe@example.com' },
      body: { first_name: 'Jenny' },
    });
    const res = mockRes();

    await UserController.updateProfile(req, res);

    expect(UserModel.update).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ first_name: 'Jenny' }),
    );
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to update profile.' });
  });
});

// ─────────────────────────────────────────────
// delete
// ─────────────────────────────────────────────
describe('delete', () => {
  it('returns 200 when the user is deleted', async () => {
    UserModel.delete.mockResolvedValue(true);

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await UserController.delete(req, res);

    expect(UserModel.delete).toHaveBeenCalledWith('1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'User deleted successfully' });
  });

  it('returns 404 when the user does not exist', async () => {
    UserModel.delete.mockResolvedValue(false);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await UserController.delete(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
  });

  it('returns 500 on a model error', async () => {
    UserModel.delete.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await UserController.delete(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});

// ─────────────────────────────────────────────
// deactivate
// ─────────────────────────────────────────────
describe('deactivate', () => {
  it('returns 200 with the deactivated user', async () => {
    const deactivatedUser = { ...USER, is_active: false };
    UserModel.deactivate.mockResolvedValue(deactivatedUser);

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await UserController.deactivate(req, res);

    expect(UserModel.deactivate).toHaveBeenCalledWith('1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'User deactivated',
      user: deactivatedUser,
    });
  });

  it('returns 404 when the user does not exist', async () => {
    UserModel.deactivate.mockResolvedValue(null);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await UserController.deactivate(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
  });

  it('returns 500 on a model error', async () => {
    UserModel.deactivate.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await UserController.deactivate(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});
