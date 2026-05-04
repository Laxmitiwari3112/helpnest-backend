import express from 'express';
import {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
  getWorkerServices,
} from '../controllers/serviceController.js';

import { verifyToken } from '../middleware/authMiddleware.js';
import {
  validateCreateService,
  validateUpdateService,
} from '../middleware/serviceValidation.js';

const router = express.Router();

// ✅ PROTECTED WORKER ROUTES FIRST
router.get('/worker/services', verifyToken, getWorkerServices);
router.get('/me', verifyToken, getWorkerServices);

// ✅ PUBLIC ROUTES
router.get('/', getServices);
router.get('/:id', getServiceById);

// ✅ CRUD
router.post('/', verifyToken, validateCreateService, createService);
router.put('/:id', verifyToken, validateUpdateService, updateService);
router.delete('/:id', verifyToken, deleteService);

export default router;