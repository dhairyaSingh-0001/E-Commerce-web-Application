import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { createOrder, listOrders, updateOrder } from '../fallbackStore.js';

const router = express.Router();

router.get('/', authenticate, async (_req, res) => {
  const orders = await listOrders();
  res.json(orders);
});

router.post('/', authenticate, async (req, res) => {
  try {
    const order = await createOrder(req.body);
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const order = await updateOrder(req.params.id, req.body);
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
