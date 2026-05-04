import express from 'express';
import {
  createReview,
  getServiceReviews,
  getWorkerReviews,
  updateReview,
  deleteReview,
  getMyReviews
} from '../controllers/reviewController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { validateCreateReview, validateUpdateReview } from '../middleware/reviewValidation.js';

const router = express.Router();

router.post('/', verifyToken, validateCreateReview, createReview);
router.get('/service/:serviceId', getServiceReviews);
router.get('/worker/:workerId', getWorkerReviews);
router.put('/:id', verifyToken, validateUpdateReview, updateReview);
router.delete('/:id', verifyToken, deleteReview);
router.get('/my', verifyToken, getMyReviews);

export default router;
