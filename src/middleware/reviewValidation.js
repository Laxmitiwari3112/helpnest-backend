import { body, validationResult } from 'express-validator';
import { isValidObjectId } from 'mongoose';

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

export const validateCreateReview = [
  body('bookingId')
    .notEmpty().withMessage('Booking ID is required')
    .custom(value => {
      if (!isValidObjectId(value)) {
        throw new Error('Invalid Booking ID format');
      }
      return true;
    }),
  body('rating')
    .notEmpty().withMessage('Rating is required')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .trim()
    .notEmpty().withMessage('Comment is required')
    .isLength({ min: 10 }).withMessage('Comment must be at least 10 characters')
    .isLength({ max: 500 }).withMessage('Comment cannot exceed 500 characters'),
  handleValidationErrors,
];

export const validateUpdateReview = [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .notEmpty().withMessage('Comment cannot be empty')
    .isLength({ min: 10 }).withMessage('Comment must be at least 10 characters')
    .isLength({ max: 500 }).withMessage('Comment cannot exceed 500 characters'),
  handleValidationErrors,
];
