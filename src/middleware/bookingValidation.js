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

export const validateCreateBooking = [
  body('serviceId')
    .notEmpty().withMessage('Service ID is required')
    .custom(value => {
      if (!isValidObjectId(value)) {
        throw new Error('Invalid Service ID format');
      }
      return true;
    }),
  body('date')
    .notEmpty().withMessage('Date is required')
    .isISO8601().withMessage('Date must be in valid ISO 8601 format')
    .custom(value => {
      const bookingDate = new Date(value);
      const now = new Date();
      if (bookingDate <= now) {
        throw new Error('Booking date must be in the future');
      }
      return true;
    }),
  body('time')
    .notEmpty().withMessage('Time is required')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Time must be in HH:mm format'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
  handleValidationErrors,
];
