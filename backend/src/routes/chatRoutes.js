// Purpose: Express router for /api/chat endpoint.
import { Router } from 'express';
import { handleChat } from '../controllers/chatController.js';

const router = Router();
router.post('/', handleChat);

export default router;
