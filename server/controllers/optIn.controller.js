import OptInModel from '../models/optIn.model.js';

class OptInController {
  // POST /api/sustainability/opt-ins
  create = async (req, res) => {
    try {
      const { name, email } = req.body;
      if (!name || !email) {
        return res.status(400).json({ error: 'Name and Email are required' });
      }

      const record = await OptInModel.create(req.body);
      res.status(201).json(record);
    } catch (error) {
      console.error('OptIn create error:', error);
      res.status(500).json({ error: 'Failed to save opt-in details' });
    }
  };

  // GET /api/sustainability/opt-ins
  getAll = async (req, res) => {
    try {
      const records = await OptInModel.findAll();
      res.status(200).json(records);
    } catch (error) {
      console.error('OptIn getAll error:', error);
      res.status(500).json({ error: 'Failed to retrieve records' });
    }
  };
}

export default new OptInController();
