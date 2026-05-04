import Notification from '../models/Notification.js';

export const getNotifications = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { page = 1, limit = 20, unreadOnly = false } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = { userId: req.user.id };
    if (unreadOnly === 'true') {
      filter.isRead = false;
    }

    const notifications = await Notification.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Notification.countDocuments(filter);

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: `Found ${notifications.length} notifications`,
    });

    res.status(200).json({
      success: true,
      data: notifications,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
      message: `Found ${notifications.length} notifications`,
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

export const markAsRead = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { id } = req.params;

    const notification = await Notification.findById(id);

    if (!notification) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Notification not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
        error: 'NOTIFICATION_NOT_FOUND',
      });
    }

    if (notification.userId.toString() !== req.user.id) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to mark this notification',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to mark this notification',
        error: 'UNAUTHORIZED',
      });
    }

    notification.isRead = true;
    await notification.save();

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Notification marked as read',
    });

    res.status(200).json({
      success: true,
      data: notification,
      message: 'Notification marked as read',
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

export const markAllAsRead = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const result = await Notification.updateMany(
      { userId: req.user.id, isRead: false },
      { isRead: true }
    );

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: `Marked ${result.modifiedCount} notifications as read`,
    });

    res.status(200).json({
      success: true,
      data: {
        modifiedCount: result.modifiedCount,
      },
      message: `Marked ${result.modifiedCount} notifications as read`,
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
