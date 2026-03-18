import express from 'express';
import { createMessage, getChats, getMessages } from '../controllers/chatController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authMiddleware, getChats);
router.get('/:chatId/messages', authMiddleware, getMessages);
router.post('/message', authMiddleware, createMessage);

export default router;
