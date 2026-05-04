import express from 'express';
import {
  applyAsWorker,
  getWorkerProfile,
  updateWorkerProfile,
  getWorkerById,
  getWorkers,
} from '../controllers/workerController.js';

import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/apply', verifyToken, applyAsWorker);
router.get('/me', verifyToken, getWorkerProfile);
router.put('/me', verifyToken, updateWorkerProfile);
router.get('/', getWorkers);
router.get('/:workerId', getWorkerById);

export default router;