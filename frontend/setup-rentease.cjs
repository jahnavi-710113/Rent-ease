const fs = require('fs');
const path = require('path');

const base = __dirname;
const src = path.join(base, 'src');

['components', 'context', 'pages'].forEach((dir) => {
  const full = path.join(src, dir);
  if (!fs.existsSync(full)) fs.mkdirSync(full, { recursive: true });
});

const files = {
  'tailwind.config.js': `/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {} },
  plugins: [],
};
`,

  'postcss.config.js': `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`,

  'src/index.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
  background-color: #f8fafc;
}
`,

  'src/main.jsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,

  'src/App.jsx': `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
`,

  'src/context/AuthContext.jsx': `/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('user');
      }
    }
  }, []);

  const login = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
`,

  'src/context/CartContext.jsx': `/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product, tenure, monthlyRent) => {
    setCart((prev) => {
      const exists = prev.find(
        (item) => item.product._id === product._id && item.tenure === tenure
      );
      if (exists) {
        return prev.map((item) =>
          item.product._id === product._id && item.tenure === tenure
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, tenure, monthlyRent, quantity: 1 }];
    });
  };

  const removeFromCart = (productId, tenure) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product._id === productId && item.tenure === tenure)
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartTotalMonthly = cart.reduce(
    (sum, item) => sum + item.monthlyRent * item.quantity,
    0
  );
  const cartTotalDeposit = cart.reduce(
    (sum, item) => sum + item.product.securityDeposit * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        cartTotalMonthly,
        cartTotalDeposit,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
`,

  'src/components/Navbar.jsx': `import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">
        <Link to="/" className="text-2xl font-bold text-blue-600">
          RentEase
        </Link>
        <div className="flex items-center gap-6 text-gray-700">
          <Link to="/products" className="hover:text-blue-600">
            Browse
          </Link>
          <Link to="/cart" className="relative hover:text-blue-600">
            Cart
            {cart.length > 0 && (
              <span className="absolute -top-2 -right-3 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </Link>
          {user ? (
            <>
              <Link to="/dashboard" className="hover:text-blue-600">
                My Rentals
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="hover:text-blue-600 font-semibold">
                  Admin
                </Link>
              )}
              <button
                onClick={logout}
                className="text-sm text-red-500 hover:underline"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
`,

  'src/components/ProductCard.jsx': `/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const lowestRent = Math.min(
    ...product.tenurePricing.map((t) => t.monthlyRent)
  );

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition">
      <img
        src={product.image}
        alt={product.name}
        className="h-48 w-full object-cover"
      />
      <div className="p-4">
        <h3 className="font-semibold text-lg truncate">{product.name}</h3>
        <p className="text-sm text-gray-500">
          {product.category} • {product.subCategory}
        </p>
        <p className="mt-2 text-blue-600 font-bold">From ₹{lowestRent}/mo</p>
        <p className="text-xs text-gray-400">
          Deposit: ₹{product.securityDeposit} (Refundable)
        </p>
        <Link
          to={'/product/' + product._id}
          className="mt-3 block text-center bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          View Plans
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;
`,

  'src/pages/Home.jsx': `import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Furniture & Appliances on Rent
          </h1>
          <p className="text-lg md:text-xl mb-8">
            Flexible monthly plans, free maintenance, and easy relocation. Starting at just ₹253/mo.
          </p>
          <Link
            to="/products"
            className="bg-white text-blue-700 font-semibold px-8 py-3 rounded-full hover:bg-gray-100"
          >
            Browse Products
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto py-16 px-4">
        <h2 className="text-2xl font-bold mb-8 text-center">Shop by Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link
            to="/products?category=Furniture"
            className="bg-blue-50 rounded-xl p-8 text-center hover:shadow-lg transition"
          >
            <h3 className="text-2xl font-semibold text-blue-700">Furniture</h3>
            <p className="text-gray-600 mt-2">
              Beds, Sofas, Tables, Wardrobes & more
            </p>
          </Link>
          <Link
            to="/products?category=Appliances"
            className="bg-green-50 rounded-xl p-8 text-center hover:shadow-lg transition"
          >
            <h3 className="text-2xl font-semibold text-green-700">Appliances</h3>
            <p className="text-gray-600 mt-2">
              Fridges, Washing Machines, TVs & more
            </p>
          </Link>
        </div>
      </section>

      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl mb-3">🔍</div>
              <h3 className="font-semibold">1. Browse & Select</h3>
              <p className="text-gray-500 text-sm">
                Choose products and your preferred tenure (3–36 months).
              </p>
            </div>
            <div>
              <div className="text-4xl mb-3">🚚</div>
              <h3 className="font-semibold">2. Schedule Delivery</h3>
              <p className="text-gray-500 text-sm">
                Pick a delivery date that works for you.
              </p>
            </div>
            <div>
              <div className="text-4xl mb-3">🛠️</div>
              <h3 className="font-semibold">3. Use & Relax</h3>
              <p className="text-gray-500 text-sm">
                Free maintenance and easy returns when you’re done.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
`,

  'src/pages/Products.jsx': `import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category') || '';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get(
          'http://localhost:5000/api/products?category=' + category
        );
        setProducts(data);
        setError('');
      } catch (err) {
        setError('Could not load products. Make sure backend is running on port 5000 and seeded.');
        console.error(err);
      }
    };
    fetchProducts();
  }, [category]);

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">{category || 'All Products'}</h1>
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}
      {products.length === 0 && !error && (
        <p className="text-gray-500">No products found.</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
};

export default Products;
`,

  'src/pages/ProductDetail.jsx': `import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [selectedTenure, setSelectedTenure] = useState(null);

  useEffect(() => {
    axios
      .get('http://localhost:5000/api/products/' + id)
      .then((res) => {
        setProduct(res.data);
        setSelectedTenure(res.data.tenurePricing[0]);
      })
      .catch((err) => console.error(err));
  }, [id]);

  if (!product) {
    return <p className="p-10 text-center">Loading product...</p>;
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 grid md:grid-cols-2 gap-10">
      <img
        src={product.image}
        alt={product.name}
        className="rounded-xl w-full h-80 object-cover"
      />
      <div>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="text-gray-500">
          {product.category} • {product.subCategory}
        </p>
        <p className="mt-4 text-gray-700">
          {product.description || 'Premium quality product for your home.'}
        </p>

        <div className="mt-6">
          <h2 className="font-semibold mb-2">Choose Tenure</h2>
          <div className="flex flex-wrap gap-3">
            {product.tenurePricing.map((t) => (
              <button
                key={t.months}
                onClick={() => setSelectedTenure(t)}
                className={
                  'px-4 py-2 rounded-lg border ' +
                  (selectedTenure?.months === t.months
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300')
                }
              >
                {t.months} mo – ₹{t.monthlyRent}/mo
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm">
            Security Deposit:{' '}
            <strong>₹{product.securityDeposit}</strong> (100% refundable)
          </p>
          <p className="text-sm mt-1">
            Monthly Rent:{' '}
            <strong className="text-blue-600">
              ₹{selectedTenure?.monthlyRent}
            </strong>
          </p>
        </div>

        <button
          onClick={() => {
            addToCart(product, selectedTenure.months, selectedTenure.monthlyRent);
            navigate('/cart');
          }}
          className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
`,

  'src/pages/Cart.jsx': `import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const { cart, removeFromCart, cartTotalMonthly, cartTotalDeposit } = useCart();

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>
      {cart.length === 0 ? (
        <p>
          Your cart is empty.{' '}
          <Link to="/products" className="text-blue-600 underline">
            Browse products
          </Link>
        </p>
      ) : (
        <>
          {cart.map((item) => (
            <div
              key={item.product._id + '-' + item.tenure}
              className="flex items-center justify-between bg-white shadow rounded-lg p-4 mb-3"
            >
              <div>
                <p className="font-semibold">{item.product.name}</p>
                <p className="text-sm text-gray-500">
                  {item.tenure} months • ₹{item.monthlyRent}/mo
                </p>
                <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
              </div>
              <button
                onClick={() => removeFromCart(item.product._id, item.tenure)}
                className="text-red-500 text-sm"
              >
                Remove
              </button>
            </div>
          ))}

          <div className="bg-white shadow rounded-lg p-4 mt-6">
            <div className="flex justify-between">
              <span>Total Monthly Rent</span>
              <span className="font-semibold">₹{cartTotalMonthly}</span>
            </div>
            <div className="flex justify-between mt-2">
              <span>Total Security Deposit (Refundable)</span>
              <span className="font-semibold">₹{cartTotalDeposit}</span>
            </div>
            <Link
              to="/checkout"
              className="mt-4 block text-center bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700"
            >
              Proceed to Checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
`,

  'src/pages/Checkout.jsx': `import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Checkout = () => {
  const { cart, cartTotalMonthly, cartTotalDeposit, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setLoading(true);
    try {
      await axios.post(
        'http://localhost:5000/api/orders',
        {
          items: cart.map((i) => ({
            product: i.product._id,
            tenureMonths: i.tenure,
            monthlyRent: i.monthlyRent,
            quantity: i.quantity,
          })),
          deliveryDate,
          deliveryAddress: address,
        },
        { headers: { Authorization: 'Bearer ' + user.token } }
      );
      clearCart();
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Delivery Address</label>
          <textarea
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border rounded-lg p-2 mt-1"
            rows="3"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Preferred Delivery Date</label>
          <input
            type="date"
            required
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            className="w-full border rounded-lg p-2 mt-1"
          />
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="flex justify-between">
            <span>Monthly Rent</span>
            <strong>₹{cartTotalMonthly}</strong>
          </p>
          <p className="flex justify-between mt-1">
            <span>Refundable Deposit</span>
            <strong>₹{cartTotalDeposit}</strong>
          </p>
        </div>
        <button
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Placing Order...' : 'Confirm Rental'}
        </button>
      </form>
    </div>
  );
};

export default Checkout;
`,

  'src/pages/Dashboard.jsx': `import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  const fetchOrders = () => {
    if (!user) return;
    axios
      .get('http://localhost:5000/api/orders/myorders', {
        headers: { Authorization: 'Bearer ' + user.token },
      })
      .then((res) => setOrders(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const raiseMaintenance = async (orderId) => {
    const issue = prompt('Describe the issue:');
    if (!issue) return;
    await axios.post(
      'http://localhost:5000/api/orders/' + orderId + '/maintenance',
      { issue },
      { headers: { Authorization: 'Bearer ' + user.token } }
    );
    alert('Maintenance request raised');
    fetchOrders();
  };

  if (!user) {
    return <p className="p-10 text-center">Please login to view your rentals.</p>;
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">My Active Rentals</h1>
      {orders.length === 0 && <p>No rentals yet.</p>}
      {orders.map((order) => (
        <div key={order._id} className="bg-white shadow rounded-lg p-4 mb-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold">Order #{order._id.slice(-6)}</p>
              <p className="text-sm text-gray-500">Status: {order.status}</p>
              <p className="text-sm">
                Monthly: ₹{order.totalMonthlyRent} | Deposit: ₹
                {order.totalSecurityDeposit}
              </p>
              <p className="text-sm">
                Delivery: {new Date(order.deliveryDate).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={() => raiseMaintenance(order._id)}
              className="text-sm bg-yellow-500 text-white px-3 py-1 rounded-lg"
            >
              Request Maintenance
            </button>
          </div>
          <div className="mt-3">
            {order.items.map((it) => (
              <p key={it._id} className="text-sm text-gray-600">
                • {it.product?.name} ({it.tenureMonths} months)
              </p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;
`,

  'src/pages/Admin.jsx': `import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Admin = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    const headers = { headers: { Authorization: 'Bearer ' + user.token } };
    axios.get('http://localhost:5000/api/admin/stats', headers).then((res) => setStats(res.data));
    axios.get('http://localhost:5000/api/admin/orders', headers).then((res) => setOrders(res.data));
  }, [user]);

  const updateStatus = async (id, status) => {
    const headers = { headers: { Authorization: 'Bearer ' + user.token } };
    await axios.put(
      'http://localhost:5000/api/admin/orders/' + id + '/status',
      { status },
      headers
    );
    setOrders(orders.map((o) => (o._id === id ? { ...o, status } : o)));
  };

  if (!user || user.role !== 'admin') {
    return <p className="p-10 text-center">Admin access only.</p>;
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatCard label="Users" value={stats.totalUsers} />
        <StatCard label="Products" value={stats.totalProducts} />
        <StatCard label="Active Rentals" value={stats.activeRentals} />
        <StatCard label="Total Orders" value={stats.totalOrders} />
        <StatCard label="MRR (₹)" value={stats.mrr} />
      </div>

      <h2 className="text-xl font-semibold mb-4">Manage Orders</h2>
      <div className="overflow-x-auto">
        <table className="w-full bg-white shadow rounded-lg">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Order</th>
              <th className="p-3 text-left">User</th>
              <th className="p-3 text-left">Monthly</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id} className="border-t">
                <td className="p-3">#{o._id.slice(-6)}</td>
                <td className="p-3">{o.user?.name}</td>
                <td className="p-3">₹{o.totalMonthlyRent}</td>
                <td className="p-3">{o.status}</td>
                <td className="p-3">
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    className="border rounded p-1 text-sm"
                  >
                    {['Pending', 'Confirmed', 'Delivered', 'Active', 'Returned', 'Cancelled'].map(
                      (s) => (
                        <option key={s}>{s}</option>
                      )
                    )}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// eslint-disable-next-line react/prop-types
const StatCard = ({ label, value }) => (
  <div className="bg-white shadow rounded-lg p-4">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="text-2xl font-bold">{value ?? '—'}</p>
  </div>
);

export default Admin;
`,

  'src/pages/Login.jsx': `import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });
      login(data);
      navigate(data.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white shadow rounded-xl">
      <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>
      <form onSubmit={submit} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border p-2 rounded"
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border p-2 rounded"
        />
        <button className="w-full bg-blue-600 text-white py-2 rounded-lg">
          Login
        </button>
      </form>
      <p className="text-sm text-center mt-4">
        No account?{' '}
        <Link to="/register" className="text-blue-600 underline">
          Register
        </Link>
      </p>
      <p className="text-xs text-center text-gray-400 mt-2">
        Admin: admin@rentease.com / admin123
      </p>
    </div>
  );
};

export default Login;
`,

  'src/pages/Register.jsx': `import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/register', form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white shadow rounded-xl">
      <h1 className="text-2xl font-bold mb-6 text-center">Create Account</h1>
      <form onSubmit={submit} className="space-y-4">
        <input
          placeholder="Name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border p-2 rounded"
        />
        <input
          type="email"
          placeholder="Email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border p-2 rounded"
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border p-2 rounded"
        />
        <button className="w-full bg-blue-600 text-white py-2 rounded-lg">
          Register
        </button>
      </form>
    </div>
  );
};

export default Register;
`,
};

Object.entries(files).forEach(([relPath, content]) => {
  const fullPath = path.join(base, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('Wrote:', relPath);
});

const appCss = path.join(src, 'App.css');
if (fs.existsSync(appCss)) {
  fs.unlinkSync(appCss);
  console.log('Removed default src/App.css');
}

console.log('\nRentEase frontend files created successfully!');