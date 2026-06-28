import bcrypt from 'bcryptjs';
import Product from './models/Product.js';
import User from './models/User.js';
import Order from './models/Order.js';

export const seedData = async () => {
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany([
      {
        name: 'Wireless Headphones',
        price: 99,
        description: 'Noise-cancelling over-ear headphones',
        stock: 15,
        category: 'Electronics',
      },
      {
        name: 'Smartwatch',
        price: 149,
        description: 'Fitness tracking and notifications',
        stock: 10,
        category: 'Electronics',
      },
      {
        name: 'Canvas Backpack',
        price: 59,
        description: 'Water-resistant everyday backpack',
        stock: 20,
        category: 'Accessories',
      },
    ]);
  }

  const adminCount = await User.countDocuments({ role: 'admin' });
  if (adminCount === 0) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({ name: 'Admin', email: 'admin@example.com', password: hashedPassword, role: 'admin' });
  }

  const userCount = await User.countDocuments({ role: 'user' });
  if (userCount === 0) {
    const hashedPassword = await bcrypt.hash('user123', 10);
    await User.create({ name: 'Demo User', email: 'user@example.com', password: hashedPassword, role: 'user' });
  }

  const orderCount = await Order.countDocuments();
  if (orderCount === 0) {
    const firstProduct = await Product.findOne({ name: 'Wireless Headphones' });
    if (firstProduct) {
      await Order.create({
        userEmail: 'user@example.com',
        items: [{ productId: firstProduct._id, name: firstProduct.name, price: firstProduct.price, quantity: 1 }],
        total: firstProduct.price,
        status: 'Processing',
      });
    }
  }
};
