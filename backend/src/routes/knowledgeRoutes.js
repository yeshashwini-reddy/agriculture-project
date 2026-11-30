// Purpose: Express router for /api/knowledge/search endpoint.
import { Router } from 'express';
import { handleSearchKnowledge } from '../controllers/knowledgeController.js';

const router = Router();
router.post('/search', handleSearchKnowledge);

export default router;
