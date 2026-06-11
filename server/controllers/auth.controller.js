import UserModel from '../models/user.model.js';

export const getMe = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const dbUser = await UserModel.findByEmail(req.user.email);

    const combinedUser = {
      ...req.user,
      ...(dbUser || {}),
    };

    res.status(200).json({
      user: combinedUser,
    });
  } catch (error) {
    console.error('DEBUG: Error in getMe controller:', error);
    res.status(200).json({ user: req.user });
  }
};
