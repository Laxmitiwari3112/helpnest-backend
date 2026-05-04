import User from '../models/User.js';

export const getUserProfile = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const user = await User.findById(req.user.id);
    if (!user) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'User not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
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
        createdAt: user.createdAt,
      },
      message: 'User profile retrieved',
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { name, phone, address, bio, avatar } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'User not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'USER_NOT_FOUND',
      });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (bio) user.bio = bio;
    if (avatar) user.avatar = avatar;

    await user.save();

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'User profile updated',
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
      message: 'User profile updated',
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};
