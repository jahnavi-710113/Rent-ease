// @ts-nocheck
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
