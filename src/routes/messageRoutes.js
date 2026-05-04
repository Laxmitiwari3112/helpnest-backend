import express from 'express';
import {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
} from '../controllers/messageController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/conversations', verifyToken, getConversations);
router.post('/conversations', verifyToken, createConversation);
router.get('/:conversationId', verifyToken, getMessages);
router.post('/', verifyToken, sendMessage);

export default router;
