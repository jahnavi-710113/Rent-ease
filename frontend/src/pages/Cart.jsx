// @ts-nocheck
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
