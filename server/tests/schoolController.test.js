import SchoolController from '../controllers/school.controller.js';
import SchoolModel from '../models/school.model.js';

jest.mock('../models/school.model.js', () => ({
  __esModule: true,
  default: {
    findAll: jest.fn(),
    findById: jest.fn(),
    search: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    updateStatus: jest.fn(),
  },
}));

describe('SchoolController', () => {
  let req, res;

  beforeEach(() => {
    req = { params: {}, body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    test('should return 200 and school data if found', async () => {
      const mockSchoolList = [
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
          is_cooperating: false,
          logo_url: null,
          created_at: '2026-02-09T10:28:05.265Z',
        },
        {
          school_id: 2,
          school_name: 'ADMIRALTY SECONDARY SCHOOL',
          address: '31 WOODLANDS CIRCLE',
          mrt_desc: 'ADMIRALTY MRT',
          dgp_code: 'WOODLANDS',
          mainlevel_code: 'SECONDARY (S1-S5)',
          nature_code: 'CO-ED SCHOOL',
          type_code: 'GOVERNMENT SCHOOL',
          zone_code: 'NORTH',
          status: null,
          is_cooperating: false,
          logo_url: '/schools/Admiralty Secondary School.png',
          created_at: '2026-02-09T10:28:05.265Z',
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
          is_cooperating: false,
          logo_url: '/schools/Ahmad Ibrahim Primary School.png',
          created_at: '2026-02-09T10:28:05.265Z',
        },
      ];

      SchoolModel.findAll.mockResolvedValue(mockSchoolList);

      await SchoolController.getAll(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockSchoolList);
    });

    test('should return 200 and empty array if database is empty', async () => {
      const mockSchoolList = [];

      SchoolModel.findAll.mockResolvedValue(mockSchoolList);

      await SchoolController.getAll(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockSchoolList);
    });

    test('database crash should return 500', async () => {
      const crashError = new Error('DB connection lost');
      SchoolModel.findAll.mockRejectedValue(crashError);

      await SchoolController.getAll(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Internal Server Error',
      });
    });
  });

  describe('getById', () => {
    test('should return 200 and school data if found', async () => {
      const mockSchool = {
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
        is_cooperating: false,
        logo_url: null,
        created_at: '2026-02-09T10:28:05.265Z',
      };

      req.params.id = 1;

      SchoolModel.findById.mockResolvedValue(mockSchool);

      await SchoolController.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockSchool);
    });

    test('should return 404 if school does not exist', async () => {
      req.params.id = 999;
      SchoolModel.findById.mockResolvedValue(null);

      await SchoolController.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'School not found' }),
      );
    });

    test('should return 500 if the search database query fails', async () => {
      const crashError = new Error('DB connection lost');
      SchoolModel.findById.mockRejectedValue(crashError);

      await SchoolController.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Internal Server Error',
      });
    });
  });

  describe('search', () => {
    test('should return 200 and a list of schools when valid filters are provided', async () => {
      req.body = { school_name: 'Greenwood', zone_code: 'North', type_code: 'GOVERNMENT SCHOOL' };
      const mockResults = [{ school_id: 1, school_name: 'Greenwood High' }];
      SchoolModel.search.mockResolvedValue(mockResults);

      await SchoolController.search(req, res);

      // Verify that the model was called only with the fields we provided
      expect(SchoolModel.search).toHaveBeenCalledWith({
        school_name: 'Greenwood',
        zone_code: 'North',
        type_code: 'GOVERNMENT SCHOOL',
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockResults);
    });

    test('should return 400 if the filters object is empty', async () => {
      req.body = {}; // No valid search criteria

      await SchoolController.search(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('At least one valid search filter'),
        }),
      );
    });

    test('should return 404 if the search returns an empty array', async () => {
      req.body = { status: 'Inactive' };
      SchoolModel.search.mockResolvedValue([]); // Empty results

      await SchoolController.search(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'No schools found' });
    });

    test('should return 500 if the search database query fails', async () => {
      req.body = { status: 'Active' };
      SchoolModel.search.mockRejectedValue(new Error('Search failed'));

      await SchoolController.search(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
    });
  });

  describe('create', () => {
    test('should return 201 and the created school object on success', async () => {
      const newSchoolData = { school_name: 'New Academy', address: '123 Main St' };
      const createdSchool = { school_id: 50, ...newSchoolData };

      req.body = newSchoolData;
      SchoolModel.create.mockResolvedValue(createdSchool);

      await SchoolController.create(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Created',
        school: createdSchool,
      });
    });

    test('should return 500 if the creation fails', async () => {
      req.body = { school_name: 'Fail School' };
      SchoolModel.create.mockRejectedValue(new Error('Insert failed'));

      await SchoolController.create(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
    });
  });

  describe('update', () => {
    test('should return 200 and success message when fields are successfully updated', async () => {
      req.params.id = '3';
      req.body = {
        address: '81 Victoria St, Singapore 188065',
        mrt_desc: 'Dhoby Ghaut MRT',
      };
      const mockSchool = { school_id: '3', address: '82 Victoria St', mrt_desc: 'City Hall MRT' };

      SchoolModel.update.mockResolvedValue(mockSchool);

      await SchoolController.update(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockSchool);
    });

    test('should return 400 if no fields provided', async () => {
      req.params.id = '1';
      req.body = {};

      const mockSchool = { school_id: '3', address: '82 Victoria St', mrt_desc: 'City Hall MRT' };

      SchoolModel.update.mockResolvedValue(mockSchool);

      await SchoolController.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'No valid fields provided for update' });
    });

    test('should return 400 if no VALID fields provided', async () => {
      req.params.id = '1';
      req.body = { random_field: '' };

      const mockSchool = { school_id: '3', address: '82 Victoria St', mrt_desc: 'City Hall MRT' };

      SchoolModel.update.mockResolvedValue(mockSchool);

      await SchoolController.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'No valid fields provided for update' });
    });

    test('should return 404 if school to update is not found or updated', async () => {
      req.params.id = '999';
      req.body = { status: 'Inactive' };
      SchoolModel.update.mockResolvedValue(null);

      await SchoolController.update(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'School not found or no changes made' });
    });

    test('should return 500 if database crashes during update', async () => {
      req.params.id = '1';
      req.body = { school_id: '3', address: '82 Victoria St', status: 'Active' };
      SchoolModel.update.mockRejectedValue(new Error('DB connection lost'));

      await SchoolController.update(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
    });
  });

  describe('updateStatus', () => {
    test('should return 200 and success message when status is updated', async () => {
      req.params.id = '1';
      req.body = { status: 'Active' };
      const mockSchool = { school_id: 1, status: 'Active' };
      SchoolModel.updateStatus.mockResolvedValue(mockSchool);

      await SchoolController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Status updated to Active',
        school: mockSchool,
      });
    });

    test('should return 400 if status is missing in request body', async () => {
      req.params.id = '1';
      req.body = {};

      await SchoolController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Status is required' });
    });

    test('should return 404 if school to update is not found', async () => {
      req.params.id = '999';
      req.body = { status: 'Inactive' };
      SchoolModel.updateStatus.mockResolvedValue(null);

      await SchoolController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'School not found' });
    });

    test('should return 500 if database crashes during updateStatus', async () => {
      req.params.id = '1';
      req.body = { status: 'Active' };
      SchoolModel.updateStatus.mockRejectedValue(new Error('DB connection lost'));

      await SchoolController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
    });
  });

  describe('delete', () => {
    test('should return 200 when deletion is successful', async () => {
      req.params.id = '1';
      SchoolModel.delete.mockResolvedValue(true);

      await SchoolController.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: 'Deleted successfully' });
    });

    test('should return 404 if school to delete does not exist', async () => {
      req.params.id = '999';
      SchoolModel.delete.mockResolvedValue(false); // Model returns false if nothing deleted

      await SchoolController.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'School not found' });
    });

    test('should return 500 if database crashes during delete', async () => {
      req.params.id = '1';
      SchoolModel.delete.mockRejectedValue(new Error('Internal DB Error'));

      await SchoolController.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
    });
  });
});
