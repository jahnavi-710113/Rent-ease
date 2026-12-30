// @ts-nocheck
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
