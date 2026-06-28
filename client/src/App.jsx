import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';

const API = '/api';

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [auth, setAuth] = useState(null);
  const [orders, setOrders] = useState([]);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [productForm, setProductForm] = useState({ name: '', price: '', description: '', stock: '', category: '' });
  const [mode, setMode] = useState('login');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [feedback, setFeedback] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
    const stored = localStorage.getItem('auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      setAuth(parsed);
      fetchOrders(parsed.token);
    }
  }, []);

  const fetchProducts = async () => {
    const res = await fetch(`${API}/products`);
    const data = await res.json();
    setProducts(data);
  };

  const fetchOrders = async (token) => {
    const res = await fetch(`${API}/orders`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setOrders(data);
  };

  const handleAuth = async (e, endpoint) => {
    e.preventDefault();
    const payload = endpoint === 'register' ? authForm : { email: authForm.email, password: authForm.password };
    const res = await fetch(`${API}/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('auth', JSON.stringify(data));
      setAuth(data);
      setFeedback(endpoint === 'login' ? 'Welcome back!' : 'Account created successfully');
      await fetchOrders(data.token);
      navigate('/');
    } else {
      setFeedback(data.message || 'Authentication failed');
    }
  };

  const login = (e) => handleAuth(e, 'login');
  const register = (e) => handleAuth(e, 'register');

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) => (item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setFeedback(`${product.name} added to cart`);
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) => prev.flatMap((item) => {
      if (item._id !== id) return [item];
      const nextQuantity = item.quantity + delta;
      return nextQuantity > 0 ? [{ ...item, quantity: nextQuantity }] : [];
    }));
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item._id !== id));
  };

  const checkout = async () => {
    if (!auth || cart.length === 0) return;
    const orderPayload = {
      userEmail: auth.user.email,
      items: cart.map((item) => ({ productId: item._id, name: item.name, price: item.price, quantity: item.quantity })),
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      status: 'Processing',
    };

    const res = await fetch(`${API}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify(orderPayload),
    });

    if (res.ok) {
      setCart([]);
      setFeedback('Order placed successfully');
      fetchOrders(auth.token);
    } else {
      setFeedback('Checkout failed');
    }
  };

  const addProduct = async (e) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      price: Number(productForm.price),
      description: productForm.description,
      stock: Number(productForm.stock),
      category: productForm.category,
    };
    const res = await fetch(`${API}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setProductForm({ name: '', price: '', description: '', stock: '', category: '' });
      setFeedback('Product added to catalog');
      fetchProducts();
    }
  };

  const categories = useMemo(() => ['All', ...new Set(products.map((product) => product.category))], [products]);
  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }), [products, searchTerm, selectedCategory]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>ShopHub</h1>
          <p>Premium essentials for modern living</p>
        </div>
        <nav>
          <Link to="/">Catalog</Link>
          <Link to="/orders">Orders</Link>
          {auth && <span className="pill">{auth.user.role === 'admin' ? 'Admin' : 'Member'}</span>}
        </nav>
      </header>

      <main className="content">
        {feedback && <div className="feedback">{feedback}</div>}

        {!auth ? (
          <div className="hero-grid">
            <section className="hero-card">
              <span className="eyebrow">New season arrivals</span>
              <h2>Elevate your daily routine with thoughtfully crafted essentials.</h2>
              <p>Shop curated products, manage your orders, and enjoy a seamless checkout experience designed for modern buyers.</p>
              <div className="stats">
                <div><strong>24/7</strong><span>Customer support</span></div>
                <div><strong>Fast</strong><span>Secure checkout</span></div>
                <div><strong>Trusted</strong><span>Quality-focused catalog</span></div>
              </div>
            </section>

            <section className="auth-panel">
              <div className="auth-tabs">
                <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>Login</button>
                <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => setMode('register')}>Register</button>
              </div>
              <form onSubmit={mode === 'login' ? login : register}>
                {mode === 'register' && <input placeholder="Name" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} />}
                <input type="email" placeholder="Email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
                <input type="password" placeholder="Password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
                {mode === 'register' && <select value={authForm.role} onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}><option value="user">User</option><option value="admin">Admin</option></select>}
                <button type="submit">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
              </form>
            </section>
          </div>
        ) : (
          <section className="welcome-card">
            <div>
              <span className="eyebrow">Welcome back</span>
              <h2>{auth.user.name}</h2>
              <p>{auth.user.role === 'admin' ? 'You can add products, manage inventory, and track orders from one dashboard.' : 'Continue shopping and keep an eye on every order in real time.'}</p>
            </div>
            <button className="secondary" onClick={() => { localStorage.removeItem('auth'); setAuth(null); setFeedback('Signed out'); }}>Logout</button>
          </section>
        )}

        {auth && (
          <Routes>
            <Route path="/" element={
              <div className="grid">
                <section className="panel">
                  <div className="panel-head">
                    <div>
                      <span className="eyebrow">Featured collection</span>
                      <h2>Products</h2>
                    </div>
                    <div className="filters">
                      <input placeholder="Search products" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                      <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                        {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="product-list">
                    {filteredProducts.map((product) => (
                      <article key={product._id} className="card">
                        <div className="card-badge">{product.category}</div>
                        <h3>{product.name}</h3>
                        <p>{product.description}</p>
                        <div className="meta-row">
                          <span>${product.price}</span>
                          <span>Stock: {product.stock}</span>
                        </div>
                        <button onClick={() => addToCart(product)}>Add to cart</button>
                      </article>
                    ))}
                  </div>
                </section>

                <aside className="panel sidebar">
                  <div className="panel-head">
                    <div>
                      <span className="eyebrow">Your cart</span>
                      <h2>{totalItems} item{totalItems !== 1 ? 's' : ''}</h2>
                    </div>
                  </div>
                  {cart.length === 0 ? <p className="muted">Your cart is empty. Add a few favorites to get started.</p> : cart.map((item) => (
                    <div key={item._id} className="cart-item">
                      <div>
                        <strong>{item.name}</strong>
                        <p>${item.price} each</p>
                      </div>
                      <div className="qty-controls">
                        <button className="qty" onClick={() => updateQuantity(item._id, -1)}>-</button>
                        <span>{item.quantity}</span>
                        <button className="qty" onClick={() => updateQuantity(item._id, 1)}>+</button>
                      </div>
                      <button className="remove" onClick={() => removeFromCart(item._id)}>Remove</button>
                    </div>
                  ))}
                  <div className="totals">
                    <div><span>Subtotal</span><strong>${totalPrice.toFixed(2)}</strong></div>
                    <div><span>Shipping</span><strong>Free</strong></div>
                    <div><span>Total</span><strong>${totalPrice.toFixed(2)}</strong></div>
                  </div>
                  <button className="checkout" onClick={checkout} disabled={!auth || cart.length === 0}>Checkout</button>

                  {auth?.user?.role === 'admin' && (
                    <form onSubmit={addProduct} className="admin-form">
                      <h3>Add new product</h3>
                      <input placeholder="Name" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} />
                      <input placeholder="Price" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} />
                      <input placeholder="Description" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
                      <input placeholder="Stock" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} />
                      <input placeholder="Category" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} />
                      <button type="submit">Save product</button>
                    </form>
                  )}
                </aside>
              </div>
            } />
            <Route path="/orders" element={<section className="panel orders-panel"><div className="panel-head"><div><span className="eyebrow">Order timeline</span><h2>Order tracking</h2></div></div>{orders.map((order) => <div key={order._id} className="order-card"><div className="order-top"><strong>{order.userEmail}</strong><span className="status">{order.status}</span></div><p>Total: ${order.total}</p>{order.items?.map((item) => <div key={item.productId} className="order-item">{item.name} × {item.quantity}</div>)}</div>)}</section>} />
          </Routes>
        )}
      </main>
    </div>
  );
}

export default App;
