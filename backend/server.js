import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';
import apiRouter from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDir, '..');
dotenv.config({ path: path.join(projectRoot, '.env') });

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
    imgSrc: ["'self'", 'data:', 'blob:', 'https://images.unsplash.com', 'https://files.manuscdn.com', 'https://*.manus.computer'],
    connectSrc: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'self'", 'https://*.manus.computer'],
  } },
}));
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',').map(value => value.trim()).filter(Boolean);
app.use(cors({ origin(origin, done) { if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return done(null, true); return done(new Error('Origin is not allowed by ShopEZ CORS policy.')); }, credentials: true }));
app.use(express.json({ limit: '7mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.get('/api/health', (_req, res) => res.json({ success: true, data: { service: 'ShopEZ API', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' } }));
app.use('/api', apiRouter);

const frontendDist = path.resolve(projectRoot, 'frontend/dist');
if (existsSync(path.join(frontendDist, 'index.html'))) {
  app.use(express.static(frontendDist, { maxAge: '1h', index: false }));
  app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
}
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 4000;
connectDatabase();
app.listen(port, '0.0.0.0', () => console.info(`ShopEZ API listening on port ${port}.`));
