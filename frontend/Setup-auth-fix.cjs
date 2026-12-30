const fs = require('fs');
const path = require('path');

const base = __dirname;
const src = path.join(base, 'src');
['pages', 'components', 'context'].forEach((d) =>
  fs.mkdirSync(path.join(src, d), { recursive: true })
);

const files = {
  'src/context/AuthContext.jsx': `// @ts-nocheck
/* eslint-disable */
import { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, X, ShieldAlert } from 'lucide-react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authPrompt, setAuthPrompt] = useState({ open: false, message: '' });
  const navigate = useNavigate();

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
    setAuthPrompt({ open: false, message: '' });
  };

  const updateUser = (partial) => {
    setUser((prev) => {
      const updated = { ...(prev || {}), ...partial };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('rentease_wishlist'); // remove old global wishlist
    setUser(null);
  };

  const requireAuth = (message = 'Please sign in or sign up to continue.') => {
    if (user) return true;
    setAuthPrompt({ open: true, message });
    return false;
  };

  const closeAuthPrompt = () => setAuthPrompt({ open: false, message: '' });

  return (
    <AuthContext.Provider
      value={{ user, login, logout, updateUser, requireAuth, authPrompt, closeAuthPrompt }}
    >
      {children}

      {authPrompt.open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 relative">
            <button
              onClick={closeAuthPrompt}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <ShieldAlert size={28} />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Sign In or Sign Up Required
            </h2>
            <p className="text-slate-600 text-sm mt-2">{authPrompt.message}</p>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={() => {
                  const current = window.location.pathname + window.location.search;
                  closeAuthPrompt();
                  navigate('/login?redirect=' + encodeURIComponent(current));
                }}
                className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl font-bold hover:opacity-95"
              >
                <LogIn size={17} /> Sign In
              </button>
              <button
                onClick={() => {
                  const current = window.location.pathname + window.location.search;
                  closeAuthPrompt();
                  navigate('/register?redirect=' + encodeURIComponent(current));
                }}
                className="flex items-center justify-center gap-1.5 border-2 border-blue-600 text-blue-700 py-2.5 rounded-xl font-bold hover:bg-blue-50"
              >
                <UserPlus size={17} /> Sign Up
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
`,

  'src/context/WishlistContext.jsx': `// @ts-nocheck
/* eslint-disable */
import { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user, requireAuth } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  const getKey = (u) => (u?._id ? 'rentease_wishlist_' + u._id : null);

  useEffect(() => {
    // Always remove old global key so logged-out state never shows old items
    localStorage.removeItem('rentease_wishlist');

    if (!user) {
      setWishlist([]);
      return;
    }

    const key = getKey(user);
    try {
      const stored = key ? localStorage.getItem(key) : null;
      setWishlist(stored ? JSON.parse(stored) : []);
    } catch {
      setWishlist([]);
    }
  }, [user?._id]);

  const persist = (items) => {
    setWishlist(items);
    if (user) {
      const key = getKey(user);
      if (key) localStorage.setItem(key, JSON.stringify(items));
    }
  };

  const isWishlisted = (productId) =>
    wishlist.some((item) => item._id === productId);

  const toggleWishlist = (product) => {
    if (!user) {
      requireAuth('Please sign in or sign up to save products to your Wishlist.');
      return;
    }
    if (isWishlisted(product._id)) {
      persist(wishlist.filter((item) => item._id !== product._id));
    } else {
      persist([...wishlist, product]);
    }
  };

  const removeFromWishlist = (productId) => {
    if (!user) return;
    persist(wishlist.filter((item) => item._id !== productId));
  };

  return (
    <WishlistContext.Provider
      value={{ wishlist, isWishlisted, toggleWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
`,

  'src/context/CartContext.jsx': `// @ts-nocheck
/* eslint-disable */
import { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user, requireAuth } = useAuth();
  const [cart, setCart] = useState([]);

  useEffect(() => {
    if (!user) {
      setCart([]);
    }
  }, [user?._id]);

  const addToCart = (product, tenure, monthlyRent) => {
    if (!user) {
      requireAuth('Please sign in or sign up to add items to your Cart.');
      return false;
    }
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
    return true;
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

  'src/components/Navbar.jsx': `// @ts-nocheck
/* eslint-disable */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  LogOut,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const Navbar = () => {
  const { user, logout, requireAuth } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) navigate('/products?search=' + encodeURIComponent(q));
    else navigate('/products');
  };

  const itemCount = cart.reduce((s, i) => s + i.quantity, 0);
  const wishCount = user ? wishlist.length : 0;

  return (
    <nav className="glass-nav shadow-sm border-b border-slate-200/70 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16 gap-2">
        <Link to="/" className="text-2xl font-extrabold tracking-tight text-blue-600 shrink-0">
          Rent<span className="text-indigo-600">Ease</span>
        </Link>

        <form
          onSubmit={handleSearch}
          className="hidden md:flex items-center bg-slate-100/90 border border-slate-200/70 rounded-full px-3 py-2 flex-1 max-w-md mx-4 focus-within:ring-2 focus-within:ring-blue-500/40"
        >
          <Search size={18} className="text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search beds, sofas, fridges..."
            className="bg-transparent outline-none px-2 text-sm w-full text-slate-700"
          />
        </form>

        <div className="flex items-center gap-3 md:gap-5 text-slate-700">
          <Link to="/products" className="hover:text-blue-600 hidden sm:inline text-sm font-semibold">
            Browse
          </Link>

          <Link
            to="/apply-rent"
            onClick={(e) => {
              if (!user) {
                e.preventDefault();
                requireAuth('Please sign in or sign up to submit a rental application.');
              }
            }}
            className="hover:text-blue-600 hidden md:flex items-center gap-1 text-sm font-semibold text-indigo-600"
          >
            <FileText size={17} /> Apply Rent
          </Link>

          <Link
            to="/wishlist"
            onClick={(e) => {
              if (!user) {
                e.preventDefault();
                requireAuth('Please sign in or sign up to view and save items in your Wishlist.');
              }
            }}
            className="relative hover:text-rose-600 transition"
            title="Wishlist"
          >
            <Heart size={22} />
            {wishCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[10px] rounded-full h-5 min-w-5 px-1 flex items-center justify-center font-bold">
                {wishCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative hover:text-blue-600 transition"
            title="Cart"
          >
            <ShoppingCart size={22} />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] rounded-full h-5 min-w-5 px-1 flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="hover:text-indigo-600 hidden sm:flex items-center gap-1 text-sm font-semibold"
                >
                  <ShieldCheck size={18} /> Admin
                </Link>
              )}
              <Link to="/profile" className="flex items-center gap-2 hover:text-blue-600">
                <span className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center font-bold shadow">
                  {(user.name || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="hidden lg:inline text-sm font-semibold max-w-24 truncate">
                  {user.name}
                </span>
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="text-rose-500 hover:text-rose-600"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow"
            >
              <User size={16} /> Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
`,

  'src/components/ProductCard.jsx': `// @ts-nocheck
/* eslint-disable */
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';

const FALLBACK = 'https://placehold.co/600x400/1e40af/ffffff?text=RentEase';

const ProductCard = ({ product }) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const liked = isWishlisted(product._id);
  const lowestRent = Math.min(
    ...(product.tenurePricing || []).map((t) => t.monthlyRent)
  );

  return (
    <div className="pro-card rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition duration-200 relative group">
      <button
        type="button"
        onClick={() => toggleWishlist(product)}
        className={
          'absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition ' +
          (liked
            ? 'bg-rose-500 text-white'
            : 'bg-white/90 text-slate-600 hover:text-rose-500')
        }
        title={liked ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
      </button>

      <img
        src={product.image || FALLBACK}
        alt={product.name}
        className="h-48 w-full object-cover group-hover:scale-[1.02] transition duration-300"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = FALLBACK;
        }}
      />
      <div className="p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
          {product.subCategory || product.category}
        </span>
        <h3 className="font-bold text-lg truncate mt-2 text-slate-900">{product.name}</h3>
        <p className="text-xs text-slate-500">{product.category} • Free Maintenance</p>
        <div className="mt-3 flex items-baseline justify-between">
          <p className="text-blue-600 font-extrabold text-lg">₹{lowestRent}/mo</p>
          <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
            Refundable ₹{product.securityDeposit}
          </span>
        </div>
        <Link
          to={'/product/' + product._id}
          className="mt-4 block text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2 rounded-xl font-semibold hover:opacity-95 shadow-sm"
        >
          View Plans
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;
`,

  'src/pages/Login.jsx': `// @ts-nocheck
/* eslint-disable */
import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });
      login(data);
      navigate(redirect || (data.role === 'admin' ? '/admin' : '/dashboard'));
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 pro-card rounded-2xl">
      <h1 className="text-2xl font-extrabold mb-1 text-center text-slate-900">Sign In</h1>
      <p className="text-xs text-center text-slate-500 mb-6">
        Access your wishlist, cart, rentals & KYC applications
      </p>
      <form onSubmit={submit} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded-xl p-2.5"
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border rounded-xl p-2.5"
        />
        <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl font-bold">
          Sign In
        </button>
      </form>
      <p className="text-sm text-center mt-4">
        No account?{' '}
        <Link
          to={redirect ? '/register?redirect=' + encodeURIComponent(redirect) : '/register'}
          className="text-blue-600 underline font-semibold"
        >
          Sign Up
        </Link>
      </p>
      <p className="text-xs text-center text-slate-400 mt-2">
        Admin: admin@rentease.com / admin123
      </p>
    </div>
  );
};

export default Login;
`,

  'src/pages/Register.jsx': `// @ts-nocheck
/* eslint-disable */
import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/register', form);
      login(data);
      navigate(redirect || '/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 pro-card rounded-2xl">
      <h1 className="text-2xl font-extrabold mb-1 text-center text-slate-900">Create Account</h1>
      <p className="text-xs text-center text-slate-500 mb-6">
        Sign up to rent furniture & appliances with free maintenance
      </p>
      <form onSubmit={submit} className="space-y-4">
        <input
          placeholder="Full Name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded-xl p-2.5"
        />
        <input
          type="email"
          placeholder="Email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border rounded-xl p-2.5"
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border rounded-xl p-2.5"
        />
        <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl font-bold">
          Sign Up
        </button>
      </form>
      <p className="text-sm text-center mt-4">
        Already have an account?{' '}
        <Link
          to={redirect ? '/login?redirect=' + encodeURIComponent(redirect) : '/login'}
          className="text-blue-600 underline font-semibold"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
};

export default Register;
`,

  'src/pages/Wishlist.jsx': `// @ts-nocheck
/* eslint-disable */
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart, LogIn } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const FALLBACK = 'https://placehold.co/200x160/1e40af/ffffff?text=RentEase';

const Wishlist = () => {
  const { user } = useAuth();
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center pro-card rounded-3xl mt-10">
        <Heart className="mx-auto text-rose-500 mb-3" size={44} />
        <h1 className="text-2xl font-extrabold text-slate-900">Sign In to View Wishlist</h1>
        <p className="text-slate-600 text-sm mt-2">
          Save your favourite furniture and appliances to your personal wishlist.
        </p>
        <div className="flex justify-center gap-3 mt-6">
          <Link
            to="/login?redirect=/wishlist"
            className="flex items-center gap-1.5 bg-blue-600 text-white px-6 py-2.5 rounded-full font-semibold"
          >
            <LogIn size={17} /> Sign In
          </Link>
          <Link
            to="/register?redirect=/wishlist"
            className="border-2 border-blue-600 text-blue-700 px-6 py-2.5 rounded-full font-semibold"
          >
            Sign Up
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-extrabold flex items-center gap-2 text-slate-900">
          <Heart className="text-rose-500" fill="currentColor" /> My Wishlist
        </h1>
        <span className="text-sm text-slate-500">{wishlist.length} saved item(s)</span>
      </div>

      {wishlist.length === 0 ? (
        <div className="pro-card rounded-2xl p-10 text-center">
          <p className="text-slate-600 mb-4">Your wishlist is empty.</p>
          <Link
            to="/products"
            className="inline-block bg-blue-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-blue-700"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((product) => {
            const firstPlan = product.tenurePricing?.[0] || { months: 3, monthlyRent: 499 };
            return (
              <div key={product._id} className="pro-card rounded-2xl overflow-hidden flex flex-col">
                <img
                  src={product.image || FALLBACK}
                  alt={product.name}
                  className="h-44 w-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = FALLBACK;
                  }}
                />
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-bold text-lg text-slate-900">{product.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {product.category} • {product.subCategory}
                  </p>
                  <p className="mt-2 text-blue-600 font-bold">From ₹{firstPlan.monthlyRent}/mo</p>
                  <p className="text-xs text-slate-400">Deposit: ₹{product.securityDeposit}</p>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => addToCart(product, firstPlan.months, firstPlan.monthlyRent)}
                      className="flex-1 flex items-center justify-center gap-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-700"
                    >
                      <ShoppingCart size={16} /> Add to Cart
                    </button>
                    <button
                      onClick={() => removeFromWishlist(product._id)}
                      className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                      title="Remove"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <Link
                    to={'/product/' + product._id}
                    className="mt-2 text-center text-sm text-blue-600 hover:underline font-medium"
                  >
                    View Details & Plans
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
`,

  'src/pages/Cart.jsx': `// @ts-nocheck
/* eslint-disable */
import { Link } from 'react-router-dom';
import { Trash2, LogIn } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const FALLBACK = 'https://placehold.co/150x150/1e40af/ffffff?text=RentEase';

const Cart = () => {
  const { user } = useAuth();
  const { cart, removeFromCart, cartTotalMonthly, cartTotalDeposit } = useCart();

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center pro-card rounded-3xl mt-10">
        <h1 className="text-2xl font-extrabold text-slate-900">Sign In to View Cart</h1>
        <p className="text-slate-600 text-sm mt-2">
          Please sign in or sign up to select products and place rental orders.
        </p>
        <div className="flex justify-center gap-3 mt-6">
          <Link
            to="/login?redirect=/products"
            className="flex items-center gap-1.5 bg-blue-600 text-white px-6 py-2.5 rounded-full font-semibold"
          >
            <LogIn size={17} /> Sign In
          </Link>
          <Link
            to="/register?redirect=/products"
            className="border-2 border-blue-600 text-blue-700 px-6 py-2.5 rounded-full font-semibold"
          >
            Sign Up
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>
      {cart.length === 0 ? (
        <div className="pro-card rounded-2xl p-8 text-center">
          <p className="mb-4 text-slate-600">Your cart is empty.</p>
          <Link
            to="/products"
            className="inline-block bg-blue-600 text-white px-6 py-2.5 rounded-full font-semibold"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <>
          {cart.map((item) => (
            <div
              key={item.product._id + '-' + item.tenure}
              className="flex items-center justify-between gap-4 pro-card rounded-2xl p-4 mb-3"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.product.image || FALLBACK}
                  alt={item.product.name}
                  className="w-20 h-20 object-cover rounded-lg border"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = FALLBACK;
                  }}
                />
                <div>
                  <p className="font-semibold">{item.product.name}</p>
                  <p className="text-sm text-gray-500">
                    {item.tenure} months • ₹{item.monthlyRent}/mo
                  </p>
                  <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                  <p className="text-xs text-gray-400">
                    Deposit: ₹{item.product.securityDeposit}
                  </p>
                </div>
              </div>

              <button
                onClick={() => removeFromCart(item.product._id, item.tenure)}
                className="flex items-center gap-1 text-red-500 text-sm hover:text-red-700"
              >
                <Trash2 size={16} /> Remove
              </button>
            </div>
          ))}

          <div className="pro-card rounded-2xl p-4 mt-6">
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

  'src/pages/ProductDetail.jsx': `// @ts-nocheck
/* eslint-disable */
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const FALLBACK = 'https://placehold.co/600x400/1e40af/ffffff?text=RentEase';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { requireAuth } = useAuth();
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
        src={product.image || FALLBACK}
        alt={product.name}
        className="rounded-2xl w-full h-80 object-cover shadow"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = FALLBACK;
        }}
      />
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">{product.name}</h1>
        <p className="text-slate-500">
          {product.category} • {product.subCategory}
        </p>
        <p className="mt-4 text-slate-700">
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
                  'px-4 py-2 rounded-xl border font-medium ' +
                  (selectedTenure?.months === t.months
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-300')
                }
              >
                {t.months} mo – ₹{t.monthlyRent}/mo
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 p-4 bg-slate-50 rounded-2xl">
          <p className="text-sm">
            Security Deposit: <strong>₹{product.securityDeposit}</strong> (100% refundable)
          </p>
          <p className="text-sm mt-1">
            Monthly Rent:{' '}
            <strong className="text-blue-600">₹{selectedTenure?.monthlyRent}</strong>
          </p>
        </div>

        <button
          onClick={() => {
            const ok = addToCart(product, selectedTenure.months, selectedTenure.monthlyRent);
            if (ok) navigate('/cart');
          }}
          className="mt-6 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold hover:opacity-95"
        >
          Add to Cart
        </button>

        <button
          onClick={() => {
            if (!requireAuth('Please sign in or sign up to submit a rental application.')) return;
            navigate('/apply-rent?product=' + product._id);
          }}
          className="mt-3 w-full border-2 border-indigo-600 text-indigo-700 py-3 rounded-xl font-bold hover:bg-indigo-50"
        >
          Apply for Rent (Upload KYC Docs)
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
`,

  'src/pages/Checkout.jsx': `// @ts-nocheck
/* eslint-disable */
import { useState } from 'react';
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
    if (!user) return navigate('/login?redirect=/checkout');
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
      navigate('/profile');
    } catch (err) {
      alert(err.response?.data?.message || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-extrabold mb-6">Checkout</h1>
      <form onSubmit={handleSubmit} className="pro-card rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium">Delivery Address</label>
          <textarea
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border rounded-xl p-2.5 mt-1"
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
            className="w-full border rounded-xl p-2.5 mt-1"
          />
        </div>
        <div className="bg-slate-50 p-4 rounded-xl">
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
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold hover:opacity-95 disabled:opacity-50"
        >
          {loading ? 'Placing Order...' : 'Confirm Rental'}
        </button>
      </form>
    </div>
  );
};

export default Checkout;
`,

  'src/App.jsx': `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Wishlist from './pages/Wishlist';
import ApplyRent from './pages/ApplyRent';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="/apply-rent" element={<ApplyRent />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
`,
};

Object.entries(files).forEach(([rel, content]) => {
  const full = path.join(base, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log('Updated:', rel);
});

console.log('Auth + Wishlist + Guest Prompt fix applied!');