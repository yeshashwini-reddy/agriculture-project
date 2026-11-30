// Purpose: Express router for /api/mandi endpoint.
import { Router } from 'express';
import { handleGetMandi } from '../controllers/mandiController.js';

const router = Router();
router.get('/', handleGetMandi);

export default router;
