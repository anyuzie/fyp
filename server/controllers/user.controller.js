import UserModel from '../models/user.model.js';

class UserController {
  getAll = async (req, res) => {
    try {
      const users = await UserModel.findAll();
      res.status(200).json(users);
    } catch (error) {
      console.error('getAllUser error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };

  getActive = async (req, res) => {
    try {
      const users = await UserModel.findActive();
      res.status(200).json(users);
    } catch (error) {
      console.error('getActiveUser error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };

  getById = async (req, res) => {
    try {
      const user = await UserModel.findById(req.params.id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.status(200).json(user);
    } catch (error) {
      console.error('getUserById error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };

  getByEmail = async (req, res) => {
    try {
      const email = (req.query.email || '').trim().toLowerCase();
      if (!email) return res.status(400).json({ message: 'email is required' });

      const user = await UserModel.findByEmail(email);
      if (!user) return res.status(404).json({ message: 'User not found' });

      res.status(200).json(user);
    } catch (error) {
      console.error('getByEmail error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };

  update = async (req, res) => {
    try {
      const { id } = req.params;

      const allowedUpdates = {
        first_name: req.body.first_name,
        last_name: req.body.last_name,
        full_name: req.body.full_name,
        phone_number: req.body.phone_number,
        number_child: req.body.number_child,
        child_details: req.body.child_details,
        school_id: req.body.school_id,
      };

      Object.keys(allowedUpdates).forEach(
        (key) => allowedUpdates[key] === undefined && delete allowedUpdates[key],
      );

      const updatedUser = await UserModel.update(id, allowedUpdates);
      if (!updatedUser) return res.status(404).json({ message: 'User not found' });

      res.status(200).json(updatedUser);
    } catch (error) {
      console.error('updateUser error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };

  updateProfile = async (req, res) => {
    try {
      if (!req.user) {
        return res.status(404).json({ error: 'Authenticated user not found in database.' });
      }

      const allowedUpdates = {
        first_name: req.body.first_name,
        last_name: req.body.last_name,
        full_name: req.body.full_name,
        phone_number: req.body.phone_number,
        number_child: req.body.number_child,
        child_details: req.body.child_details || req.body.children,
        school_id: req.body.school_id,
      };

      Object.keys(allowedUpdates).forEach(
        (key) => allowedUpdates[key] === undefined && delete allowedUpdates[key],
      );

      const updatedUser = await UserModel.update(req.user.user_id, allowedUpdates);
      res.status(200).json(updatedUser);
    } catch (error) {
      console.error('Profile update error:', error);
      res.status(500).json({ error: 'Failed to update profile.' });
    }
  };

  delete = async (req, res) => {
    try {
      const success = await UserModel.delete(req.params.id);
      if (!success) return res.status(404).json({ message: 'User not found' });
      res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('deleteUser error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };

  deactivate = async (req, res) => {
    try {
      const user = await UserModel.deactivate(req.params.id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.status(200).json({ message: 'User deactivated', user });
    } catch (error) {
      console.error('deactivateUser error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };
}

export default new UserController();
