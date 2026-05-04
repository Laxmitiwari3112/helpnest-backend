import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import Notification from '../models/Notification.js';

export const createBooking = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { serviceId, date, time, notes } = req.body;

    if (!serviceId || !date || !time) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Missing required fields',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: 'Service ID, date, and time are required',
        error: 'MISSING_FIELDS',
      });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Service not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Service not found',
        error: 'SERVICE_NOT_FOUND',
      });
    }

    const bookingDate = new Date(date);
    const existingBooking = await Booking.findOne({
      professionalId: service.professionalId,
      date: {
        $gte: new Date(bookingDate.setHours(0, 0, 0, 0)),
        $lt: new Date(bookingDate.setHours(23, 59, 59, 999)),
      },
      time,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Time slot already booked',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(409).json({
        success: false,
        message: 'Time slot already booked',
        error: 'SLOT_TAKEN',
      });
    }

    const booking = await Booking.create({
      userId: req.user.id,
      professionalId: service.professionalId,
      serviceId,
      date: new Date(date),
      time,
      duration: service.duration,
      totalAmount: service.price,
      notes: notes || null,
    });

    await Notification.create({
      userId: service.professionalId,
      message: `New booking request for ${service.title}`,
      type: 'booking',
      relatedId: booking._id,
    });

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 201,
      message: 'Booking created successfully',
    });

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking created successfully',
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

export const getUserBookings = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { status, page = 1, limit = 10 } = req.query;

    const filter = { userId: req.user.id };
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await Booking.find(filter)
      .populate('serviceId')
      .populate('professionalId', 'name email phone avatar')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Booking.countDocuments(filter);

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: `Retrieved ${bookings.length} bookings`,
    });

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
      message: `Retrieved ${bookings.length} bookings`,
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

export const getBookingById = async (req, res, next) => {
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

    const booking = await Booking.findById(id)
      .populate('serviceId')
      .populate('userId', 'name email phone avatar')
      .populate('professionalId', 'name email phone avatar');

    if (!booking) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Booking not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        error: 'BOOKING_NOT_FOUND',
      });
    }

    if (booking.userId.toString() !== req.user.id && booking.professionalId.toString() !== req.user.id) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to view this booking',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this booking',
        error: 'UNAUTHORIZED',
      });
    }

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Booking retrieved',
    });

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking retrieved',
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

export const getProfessionalBookings = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { status, page = 1, limit = 10 } = req.query;

    const filter = { professionalId: req.user.id };
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await Booking.find(filter)
      .populate('serviceId')
      .populate('userId', 'name email phone avatar')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Booking.countDocuments(filter);

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: `Retrieved ${bookings.length} bookings`,
    });

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
      message: `Retrieved ${bookings.length} bookings`,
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

export const getPendingBookings = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const bookings = await Booking.find({
      professionalId: req.user.id,
      status: 'pending',
    })
      .populate('serviceId')
      .populate('userId', 'name email phone avatar')
      .sort({ createdAt: -1 });

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: `Found ${bookings.length} pending bookings`,
    });

    res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length,
      message: `Found ${bookings.length} pending bookings`,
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

export const acceptBooking = async (req, res, next) => {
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

    let booking = await Booking.findById(id);

    if (!booking) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Booking not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        error: 'BOOKING_NOT_FOUND',
      });
    }

    if (booking.professionalId.toString() !== req.user.id) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to accept this booking',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to accept this booking',
        error: 'UNAUTHORIZED',
      });
    }

    if (booking.status !== 'pending') {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: `Cannot accept booking with status ${booking.status}`,
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: `Cannot accept booking with status ${booking.status}`,
        error: 'INVALID_STATUS',
      });
    }

    booking.status = 'confirmed';
    await booking.save();

    await Notification.create({
      userId: booking.userId,
      message: `Your booking has been accepted`,
      type: 'booking',
      relatedId: booking._id,
    });

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Booking accepted',
    });

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking accepted',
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

export const rejectBooking = async (req, res, next) => {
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
    const { reason } = req.body;

    let booking = await Booking.findById(id);

    if (!booking) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Booking not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        error: 'BOOKING_NOT_FOUND',
      });
    }

    if (booking.professionalId.toString() !== req.user.id) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to reject this booking',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to reject this booking',
        error: 'UNAUTHORIZED',
      });
    }

    if (booking.status !== 'pending') {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: `Cannot reject booking with status ${booking.status}`,
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: `Cannot reject booking with status ${booking.status}`,
        error: 'INVALID_STATUS',
      });
    }

    booking.status = 'cancelled';
    booking.cancelReason = reason || 'Rejected by professional';
    await booking.save();

    await Notification.create({
      userId: booking.userId,
      message: `Your booking has been rejected`,
      type: 'booking',
      relatedId: booking._id,
    });

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Booking rejected',
    });

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking rejected',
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

export const completeBooking = async (req, res, next) => {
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

    let booking = await Booking.findById(id);

    if (!booking) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Booking not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        error: 'BOOKING_NOT_FOUND',
      });
    }

    if (booking.professionalId.toString() !== req.user.id && booking.userId.toString() !== req.user.id) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to complete this booking',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to complete this booking',
        error: 'UNAUTHORIZED',
      });
    }

    if (booking.status !== 'confirmed') {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: `Cannot complete booking with status ${booking.status}`,
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: `Cannot complete booking with status ${booking.status}`,
        error: 'INVALID_STATUS',
      });
    }

    booking.status = 'completed';
    await booking.save();

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Booking completed',
    });

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking completed',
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

export const cancelBooking = async (req, res, next) => {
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
    const { reason } = req.body;

    let booking = await Booking.findById(id);

    if (!booking) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Booking not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        error: 'BOOKING_NOT_FOUND',
      });
    }

    if (booking.userId.toString() !== req.user.id && booking.professionalId.toString() !== req.user.id) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to cancel this booking',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to cancel this booking',
        error: 'UNAUTHORIZED',
      });
    }

    if (booking.status === 'completed' || booking.status === 'cancelled') {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: `Cannot cancel booking with status ${booking.status}`,
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: `Cannot cancel booking with status ${booking.status}`,
        error: 'INVALID_STATUS',
      });
    }

    booking.status = 'cancelled';
    booking.cancelReason = reason || 'Cancelled by user';
    await booking.save();

    await Notification.create({
      userId: booking.userId === req.user.id ? booking.professionalId : booking.userId,
      message: `Booking has been cancelled`,
      type: 'booking',
      relatedId: booking._id,
    });

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: 'Booking cancelled',
    });

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking cancelled',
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
