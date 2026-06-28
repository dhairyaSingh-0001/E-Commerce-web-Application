import express from 'express';
import { authenticate, authorizeAdmin } from '../middleware/auth.js';
import { createProduct, deleteProduct, listProducts, updateProduct } from '../fallbackStore.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  const products = await listProducts();
  res.json(products);
});

router.post('/', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const product = await createProduct(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const product = await updateProduct(req.params.id, req.body);
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', authenticate, authorizeAdmin, async (req, res) => {
  try {
    await deleteProduct(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
