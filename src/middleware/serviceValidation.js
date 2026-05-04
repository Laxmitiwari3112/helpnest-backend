import { body, validationResult } from 'express-validator';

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

const validCategories = [
  'cleaning',
  'plumbing',
  'electrical',
  'carpentry',
  'tutoring',
  'fitness',
  'design',
  'writing',
  'photography',
  'other',
];

export const validateCreateService = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(validCategories).withMessage('Invalid category'),
  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0.01 }).withMessage('Price must be a positive number'),
  body('duration')
    .optional()
    .isInt({ min: 15 }).withMessage('Duration must be at least 15 minutes'),
  handleValidationErrors,
];

export const validateUpdateService = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Title cannot be empty'),
  body('description')
    .optional()
    .trim()
    .notEmpty().withMessage('Description cannot be empty'),
  body('category')
    .optional()
    .isIn(validCategories).withMessage('Invalid category'),
  body('price')
    .optional()
    .isFloat({ min: 0.01 }).withMessage('Price must be a positive number'),
  body('duration')
    .optional()
    .isInt({ min: 15 }).withMessage('Duration must be at least 15 minutes'),
  handleValidationErrors,
];
