// Purpose: Express router for /api/weather and /api/weather/districts endpoints.
import { Router } from 'express';
import { handleGetWeather, handleListDistricts } from '../controllers/weatherController.js';

const router = Router();
router.get('/', handleGetWeather);
router.get('/districts', handleListDistricts);

export default router;
