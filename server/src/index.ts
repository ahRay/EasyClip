import express from 'express';
import cors from 'cors';
import { config } from './config';
import healthRouter from './routes/health';
import parseRouter from './routes/parse';
import { errorHandler } from './middleware/errorHandler';
import { closeBrowser } from './parsers';

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, _res, next) => {
  console.log(`[${req.method}] ${req.path}`);
  next();
});

app.use('/api', healthRouter);
app.use('/api', parseRouter);

app.get('/', (_req, res) => {
  res.json({ name: 'EasyClip API', version: '1.0.0' });
});

app.use(errorHandler);

const server = app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing server...');
  await closeBrowser();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing server...');
  await closeBrowser();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
