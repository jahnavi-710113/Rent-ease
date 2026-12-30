// @ts-nocheck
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
