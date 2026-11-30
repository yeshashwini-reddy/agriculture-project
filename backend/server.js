// Purpose: Entry point for the Farmer Advisor Express REST API backend server.
import 'dotenv/config';
import express from 'express';
import { createCorsMiddleware } from './src/middleware/cors.js';
import { apiRateLimiter } from './src/middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './src/middleware/errorHandler.js';
import healthRoutes from './src/routes/healthRoutes.js';
import weatherRoutes from './src/routes/weatherRoutes.js';
import mandiRoutes from './src/routes/mandiRoutes.js';
import knowledgeRoutes from './src/routes/knowledgeRoutes.js';
import chatRoutes from './src/routes/chatRoutes.js';
import { logInfo } from './src/utils/logger.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(createCorsMiddleware());
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiRateLimiter);

app.use('/api/health', healthRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/mandi', mandiRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/chat', chatRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  const mode = String(process.env.DEMO_MODE || 'true').toLowerCase() === 'true' ? 'DEMO' : 'LIVE';
  logInfo('server', `Farmer Advisor API listening on http://localhost:${PORT} (mode: ${mode})`);
});
