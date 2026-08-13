const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logAction = require('../utils/auditLogger');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', {
    expiresIn: '30d'
  });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.role !== 'admin') {
      const status = String(user.status || '').toLowerCase();
      if (status.includes('pending')) {
        return res.status(403).json({
          success: false,
          message: 'Your account is pending admin approval. Please wait for confirmation before signing in.'
        });
      }

      if (status.includes('inactive') || !user.isActive) {
        return res.status(403).json({ success: false, message: 'Your account is inactive. Contact Admin.' });
      }
    }

    const token = generateToken(user._id);

    await logAction({
      userId: user._id,
      action: 'LOGIN',
      entity: 'User',
      entityId: user._id,
      details: `User logged in: ${user.email} (${user.role})`
    });

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change current user password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new password' });
    }

    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    await logAction({
      userId: user._id,
      action: 'CHANGE_PASSWORD',
      entity: 'User',
      entityId: user._id,
      details: 'Password changed successfully'
    });

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { login, getMe, changePassword };
