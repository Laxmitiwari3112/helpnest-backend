export const ROLES = {
  CUSTOMER: 'customer',
  PROFESSIONAL: 'professional',
};

export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

export const SERVICE_CATEGORIES = [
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

export const BOOKING_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export const API_LIMITS = {
  GLOBAL: {
    windowMs: 15 * 60 * 1000,
    max: 100,
  },
  AUTH: {
    windowMs: 15 * 60 * 1000,
    max: 5,
  },
};

export const RESPONSE_MESSAGES = {
  SUCCESS: 'Request successful',
  CREATED: 'Resource created successfully',
  UPDATED: 'Resource updated successfully',
  DELETED: 'Resource deleted successfully',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Validation failed',
  INTERNAL_ERROR: 'Internal server error',
  ALREADY_EXISTS: 'Resource already exists',
  TIME_SLOT_BOOKED: 'Time slot already booked',
  PAYMENT_VERIFICATION_FAILED: 'Payment verification failed',
};
