import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: { ...req.body, password: '***' },
    });

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
        error: 'MISSING_FIELDS',
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
        error: 'EMAIL_EXISTS',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    const token = generateToken(user._id, user.role);

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 201,
      message: 'User registered successfully',
    });

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      message: 'User registered successfully',
    });
  } catch (error) {
    console.error('[ERROR]', error.message);
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: { ...req.body, password: '***' },
    });

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
        error: 'MISSING_CREDENTIALS',
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        error: 'INVALID_CREDENTIALS',
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        error: 'INVALID_CREDENTIALS',
      });
    }

    const token = generateToken(user._id, user.role);

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Login successful',
    });

    res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      message: 'Login successful',
    });
  } catch (error) {
    console.error('[ERROR]', error.message);
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      user: req.user?.id,
    });

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'USER_NOT_FOUND',
      });
    }

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'User profile retrieved',
    });

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        bio: user.bio,
        avatar: user.avatar,
        isVerified: user.isVerified,
        isActive: user.isActive,
      },
      message: 'User profile retrieved',
    });
  } catch (error) {
    console.error('[ERROR]', error.message);
    next(error);
  }
};