import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './db.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import { seedFallbackData } from './fallbackStore.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.warn('MongoDB unavailable, continuing with fallback data store');
  }

  await seedFallbackData();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start();
