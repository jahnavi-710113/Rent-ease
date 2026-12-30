// @ts-nocheck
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
