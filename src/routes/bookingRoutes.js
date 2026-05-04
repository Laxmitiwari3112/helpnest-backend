import express from 'express';
import {
  createBooking,
  getUserBookings,
  getBookingById,
  getProfessionalBookings,
  getPendingBookings,
  acceptBooking,
  rejectBooking,
  completeBooking,
  cancelBooking,
} from '../controllers/bookingController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { validateCreateBooking } from '../middleware/bookingValidation.js';

const router = express.Router();

// Customer routes
router.post('/', verifyToken, validateCreateBooking, createBooking);
router.get('/my', verifyToken, getUserBookings);
router.get('/:id', verifyToken, getBookingById);
router.put('/:id/cancel', verifyToken, cancelBooking);

// Professional/Worker routes
router.get('/worker/bookings', verifyToken, getProfessionalBookings);
router.get('/worker/job-requests', verifyToken, getPendingBookings);
router.put('/:id/accept', verifyToken, acceptBooking);
router.put('/:id/reject', verifyToken, rejectBooking);
router.put('/:id/complete', verifyToken, completeBooking);

export default router;
