// routes/auth.routes.js
import express from 'express';
import { authenticateCognito, attachAppUser } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/session', authenticateCognito, attachAppUser, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(200).json({
        authenticated: true,
        existingUser: false,
        onboardingRequired: true,
        role: req.auth.cognitoRole,
        identity: {
          sub: req.auth.sub,
          email: req.auth.email,
          firstName: req.auth.firstName,
          lastName: req.auth.lastName,
          fullName: req.auth.fullName,
          phoneNumber: req.auth.phoneNumber ?? null,
        },
      });
    }

    return res.status(200).json({
      authenticated: true,
      existingUser: true,
      onboardingRequired: !req.user.user_flags?.onboarding_completed,
      user: {
        user_id: req.user.user_id,
        sub: req.user.cognito_sub,
        email: req.user.email,
        first_name: req.user.first_name,
        last_name: req.user.last_name,
        full_name: req.user.full_name,
        role: req.user.role,
        status: req.user.is_active ? 'active' : 'deactivated',
        user_flags: req.user.user_flags,
        school_id: req.user.school_id,
        phone_number: req.user.phone_number,
        number_child: req.user.number_child,
        child_details: req.user.child_details,
      },
    });
  } catch (error) {
    console.error('auth/session error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get('/me', authenticateCognito, attachAppUser, async (req, res) => {
  if (!req.user) {
    return res.status(403).json({
      error: 'User is not ready for app access',
      code: 'USER_NOT_READY',
    });
  }

  return res.status(200).json({
    user: {
      sub: req.user.cognito_sub,
      email: req.user.email,
      firstname: req.user.first_name ?? '',
      lastname: req.user.last_name ?? '',
      role: req.user.role,
      status: req.user.is_active ? 'active' : 'deactivated',
      user_flags: req.user.user_flags,
    },
  });
});

export default router;
