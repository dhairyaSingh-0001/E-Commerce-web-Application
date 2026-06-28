import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

let products = [];
let users = [];
let orders = [];
let seeded = false;

const seedDefaults = async () => {
  if (seeded) return;

  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  products = [
    {
      _id: randomUUID(),
      name: 'Wireless Headphones',
      price: 99,
      description: 'Noise-cancelling over-ear headphones',
      stock: 15,
      category: 'Electronics',
    },
    {
      _id: randomUUID(),
      name: 'Smartwatch',
      price: 149,
      description: 'Fitness tracking and notifications',
      stock: 10,
      category: 'Electronics',
    },
    {
      _id: randomUUID(),
      name: 'Canvas Backpack',
      price: 59,
      description: 'Water-resistant everyday backpack',
      stock: 20,
      category: 'Accessories',
    },
  ];

  users = [
    { _id: randomUUID(), name: 'Admin', email: 'admin@example.com', password: adminPassword, role: 'admin' },
    { _id: randomUUID(), name: 'Demo User', email: 'user@example.com', password: userPassword, role: 'user' },
  ];

  orders = [
    {
      _id: randomUUID(),
      userEmail: 'user@example.com',
      items: [{ productId: products[0]._id, name: products[0].name, price: products[0].price, quantity: 1 }],
      total: products[0].price,
      status: 'Processing',
      createdAt: new Date(),
    },
  ];

  seeded = true;
};

export const seedFallbackData = async () => {
  await seedDefaults();
};

export const listProducts = async () => {
  await seedDefaults();
  return products;
};

export const createProduct = async (payload) => {
  await seedDefaults();
  const product = { _id: randomUUID(), ...payload, price: Number(payload.price), stock: Number(payload.stock) };
  products = [...products, product];
  return product;
};

export const updateProduct = async (id, payload) => {
  await seedDefaults();
  products = products.map((product) => (product._id === id ? { ...product, ...payload } : product));
  return products.find((product) => product._id === id);
};

export const deleteProduct = async (id) => {
  await seedDefaults();
  products = products.filter((product) => product._id !== id);
};

export const findUserByEmail = async (email) => {
  await seedDefaults();
  return users.find((user) => user.email === email) || null;
};

export const createUser = async ({ name, email, password, role }) => {
  await seedDefaults();
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = { _id: randomUUID(), name, email, password: hashedPassword, role };
  users = [...users, user];
  return user;
};

export const validateUser = async (email, password) => {
  await seedDefaults();
  const user = users.find((entry) => entry.email === email);
  if (!user) return null;
  const isMatch = await bcrypt.compare(password, user.password);
  return isMatch ? user : null;
};

export const listOrders = async () => {
  await seedDefaults();
  return orders;
};

export const createOrder = async (payload) => {
  await seedDefaults();
  const order = { _id: randomUUID(), ...payload, createdAt: new Date() };
  orders = [order, ...orders];
  return order;
};

export const updateOrder = async (id, payload) => {
  await seedDefaults();
  orders = orders.map((order) => (order._id === id ? { ...order, ...payload } : order));
  return orders.find((order) => order._id === id);
};
