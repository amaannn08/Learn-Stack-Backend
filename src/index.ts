import './loadEnv';
import express from 'express';
import cors from 'cors';
import thinkingRoutes from './routes/thinking';

const CORS_ORIGIN = process.env.CORS_ORIGIN;

if (!CORS_ORIGIN) {
  throw new Error('CORS_ORIGIN is not set');
}

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/thinking', thinkingRoutes);

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});