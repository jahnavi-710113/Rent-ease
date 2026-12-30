// @ts-nocheck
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
