import Review from "../models/Review.js";
import Service from "../models/Service.js";
import Booking from "../models/Booking.js";
import WorkerProfile from "../models/WorkerProfile.js";
import {
  incrementServiceRating,
  decrementServiceRating,
  updateServiceRating,
} from "../utils/ratingUtils.js";

export const createReview = async (req, res, next) => {
  try {
    console.log("[REQUEST]", {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating || !comment) {
      console.error("[ERROR]", {
        url: req.originalUrl,
        message: "Missing required fields",
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: "Booking ID, rating, and comment are required",
        error: "MISSING_FIELDS",
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      console.error("[ERROR]", {
        url: req.originalUrl,
        message: "Booking not found",
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: "Booking not found",
        error: "BOOKING_NOT_FOUND",
      });
    }

    if (booking.status !== "completed") {
      console.error("[ERROR]", {
        url: req.originalUrl,
        message: "Can only review completed bookings",
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: "Can only review completed bookings",
        error: "INVALID_STATUS",
      });
    }

    if (booking.userId.toString() !== req.user.id) {
      console.error("[ERROR]", {
        url: req.originalUrl,
        message: "Unauthorized to review this booking",
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: "Unauthorized to review this booking",
        error: "UNAUTHORIZED",
      });
    }

    const existingReview = await Review.findOne({ bookingId });
    if (existingReview) {
      console.error("[ERROR]", {
        url: req.originalUrl,
        message: "Already reviewed this booking",
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(409).json({
        success: false,
        message: "Already reviewed this booking",
        error: "ALREADY_REVIEWED",
      });
    }

    const review = await Review.create({
      userId: req.user.id,
      serviceId: booking.serviceId,
      bookingId,
      rating,
      comment,
    });

    await incrementServiceRating(booking.serviceId, rating);

    const workerProfile = await WorkerProfile.findOne({
      userId: booking.professionalId,
    });
    if (workerProfile) {
      workerProfile.totalReviews += 1;
      await workerProfile.save();
    }

    console.log("[SUCCESS]", {
      url: req.originalUrl,
      status: 201,
      message: "Review created successfully",
    });

    res.status(201).json({
      success: true,
      data: review,
      message: "Review created successfully",
    });
  } catch (error) {
    console.error("[ERROR]", {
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

export const getServiceReviews = async (req, res, next) => {
  try {
    console.log("[REQUEST]", {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { serviceId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await Review.find({ serviceId })
      .populate("userId", "name avatar")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Review.countDocuments({ serviceId });

    console.log("[SUCCESS]", {
      url: req.originalUrl,
      status: 200,
      message: `Found ${reviews.length} reviews`,
    });

    res.status(200).json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
      message: `Found ${reviews.length} reviews`,
    });
  } catch (error) {
    console.error("[ERROR]", {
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

export const getWorkerReviews = async (req, res, next) => {
  try {
    console.log("[REQUEST]", {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { workerId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const workerServices = await Service.find({ professionalId: workerId });
    const serviceIds = workerServices.map((s) => s._id);

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await Review.find({ serviceId: { $in: serviceIds } })
      .populate("userId", "name avatar")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Review.countDocuments({
      serviceId: { $in: serviceIds },
    });

    console.log("[SUCCESS]", {
      url: req.originalUrl,
      status: 200,
      message: `Found ${reviews.length} reviews`,
    });

    res.status(200).json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
      message: `Found ${reviews.length} reviews`,
    });
  } catch (error) {
    console.error("[ERROR]", {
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

export const updateReview = async (req, res, next) => {
  try {
    console.log("[REQUEST]", {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { id } = req.params;
    const { rating, comment } = req.body;

    let review = await Review.findById(id);
    if (!review) {
      console.error("[ERROR]", {
        url: req.originalUrl,
        message: "Review not found",
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: "Review not found",
        error: "REVIEW_NOT_FOUND",
      });
    }

    if (review.userId.toString() !== req.user.id) {
      console.error("[ERROR]", {
        url: req.originalUrl,
        message: "Unauthorized to update this review",
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: "Unauthorized to update this review",
        error: "UNAUTHORIZED",
      });
    }

    const oldRating = review.rating;

    if (rating) review.rating = rating;
    if (comment) review.comment = comment;

    review = await review.save();

    if (rating && oldRating !== rating) {
      await updateServiceRating(review.serviceId);
    }

    console.log("[SUCCESS]", {
      url: req.originalUrl,
      status: 200,
      message: "Review updated successfully",
    });

    res.status(200).json({
      success: true,
      data: review,
      message: "Review updated successfully",
    });
  } catch (error) {
    console.error("[ERROR]", {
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

export const deleteReview = async (req, res, next) => {
  try {
    console.log("[REQUEST]", {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { id } = req.params;

    const review = await Review.findById(id);
    if (!review) {
      console.error("[ERROR]", {
        url: req.originalUrl,
        message: "Review not found",
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: "Review not found",
        error: "REVIEW_NOT_FOUND",
      });
    }

    if (review.userId.toString() !== req.user.id) {
      console.error("[ERROR]", {
        url: req.originalUrl,
        message: "Unauthorized to delete this review",
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: "Unauthorized to delete this review",
        error: "UNAUTHORIZED",
      });
    }

    await Review.findByIdAndDelete(id);
    await decrementServiceRating(review.serviceId, review.rating);

    console.log("[SUCCESS]", {
      url: req.originalUrl,
      status: 200,
      message: "Review deleted successfully",
    });

    res.status(200).json({
      success: true,
      data: { id },
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("[ERROR]", {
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

export const getMyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ userId: req.user.id })
      .populate("serviceId", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};
