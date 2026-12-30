import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Search,
  Sparkles,
  Truck,
  ShieldCheck,
  HeartHandshake,
  CheckCircle2,
} from 'lucide-react';

const categories = [
  { label: 'Beds', query: 'Bed' },
  { label: 'Sofas', query: 'Sofa' },
  { label: 'Tables', query: 'Table' },
  { label: 'Wardrobes', query: 'Wardrobe' },
  { label: 'Fridge', query: 'Fridge' },
  { label: 'Washing Machine', query: 'Washing' },
  { label: 'TV', query: 'TV' },
  { label: 'AC', query: 'AC' },
];

const combos = [
  {
    title: 'Student Room Starter Pack',
    items: 'Single Bed + Study Table + Chair + Mattress',
    monthly: '₹1,299/mo',
    deposit: '₹2,100 refundable',
    tag: 'Popular for PG / Hostel',
    link: '/products',
    color: 'from-blue-600 to-indigo-600',
  },
  {
    title: '1BHK Essentials Combo',
    items: 'Queen Bed + 2-Seater Sofa + Wardrobe + Fridge',
    monthly: '₹2,499/mo',
    deposit: '₹4,000 refundable',
    tag: 'Best for Working Professionals',
    link: '/products',
    color: 'from-emerald-600 to-teal-600',
  },
  {
    title: 'Smart Appliance Bundle',
    items: 'Double Door Fridge + Washing Machine + 43" Smart TV',
    monthly: '₹2,899/mo',
    deposit: '₹4,400 refundable',
    tag: 'Save 20% vs individual',
    link: '/products?category=Appliances',
    color: 'from-purple-600 to-pink-600',
  },
];

const Home = () => {
  const [city, setCity] = useState('Hyderabad');
  const [pincode, setPincode] = useState('');
  const [pinStatus, setPinStatus] = useState('');

  const checkPincode = (e) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (/^\d{6}$/.test(clean)) {
      setPinStatus(`✅ Free delivery available in ${city} – ${clean}`);
    } else {
      setPinStatus('Please enter a valid 6-digit pincode');
    }
  };

  return (
    <div>
      {/* Location & Serviceability Bar */}
      <div className="bg-white/80 border-b border-slate-200/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <MapPin size={18} className="text-blue-600" />
            <span>Currently serving:</span>
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPinStatus('');
              }}
              className="font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-lg outline-none"
            >
              <option>Hyderabad</option>
              <option>Bengaluru</option>
              <option>Pune</option>
              <option>Mumbai</option>
              <option>Delhi NCR</option>
              <option>Chennai</option>
            </select>
          </div>

          <form onSubmit={checkPincode} className="flex items-center gap-2">
            <input
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="Enter 6-digit Pincode"
              maxLength={6}
              className="border border-slate-300 rounded-full px-4 py-1.5 text-sm w-44 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
            <button className="bg-blue-600 text-white px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-blue-700">
              Check
            </button>
          </form>
        </div>
        {pinStatus && (
          <div className="max-w-7xl mx-auto px-4 pb-2 text-xs font-medium text-emerald-700">
            {pinStatus}
          </div>
        )}
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 md:py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 bg-white/85 border border-blue-200 text-blue-700 text-xs font-semibold px-4 py-1.5 rounded-full shadow-sm mb-5">
            <Sparkles size={14} /> Furniture & Appliances on Rent in {city}
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-4">
            Upgrade Your Home Without{' '}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Buying Everything
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Flexible monthly plans from 3 to 36 months, 100% refundable security deposit, free
            maintenance, and doorstep delivery & pickup.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/products"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold px-8 py-3.5 rounded-full shadow-lg hover:opacity-95 transition"
            >
              Explore All Products
            </Link>
            <Link
              to="/wishlist"
              className="bg-white/90 border border-slate-200 text-slate-700 font-semibold px-8 py-3.5 rounded-full hover:bg-white transition shadow-sm"
            >
              View Saved Wishlist
            </Link>
          </div>
        </div>
      </section>

      {/* Category Quick Pills */}
      <section className="max-w-7xl mx-auto px-4 mb-10">
        <div className="pro-card rounded-2xl p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Browse Popular Categories
          </p>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.label}
                to={`/products?search=${encodeURIComponent(c.query)}`}
                className="px-4 py-2 rounded-full bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-sm font-medium transition"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Rental Combos / Bundles */}
      <section className="max-w-7xl mx-auto px-4 mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
            Rental Combos & Packages
          </h2>
          <span className="text-sm text-slate-500 hidden sm:inline">
            Curated for hassle-free move-ins
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {combos.map((bundle) => (
            <div
              key={bundle.title}
              className="pro-card rounded-3xl overflow-hidden flex flex-col justify-between hover:shadow-xl transition"
            >
              <div className={`bg-gradient-to-r ${bundle.color} text-white p-5`}>
                <span className="text-[11px] font-semibold bg-white/20 px-2.5 py-1 rounded-full">
                  {bundle.tag}
                </span>
                <h3 className="text-xl font-extrabold mt-3">{bundle.title}</h3>
                <p className="text-xs text-white/85 mt-1">{bundle.items}</p>
              </div>
              <div className="p-5">
                <div className="flex justify-between items-baseline">
                  <div>
                    <p className="text-2xl font-extrabold text-blue-600">{bundle.monthly}</p>
                    <p className="text-xs text-slate-500">{bundle.deposit}</p>
                  </div>
                  <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full font-semibold">
                    Free Maintenance
                  </span>
                </div>
                <Link
                  to={bundle.link}
                  className="mt-4 block text-center bg-slate-900 text-white py-2.5 rounded-xl font-semibold hover:bg-slate-800"
                >
                  Browse Items
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust Badges */}
      <section className="max-w-6xl mx-auto px-4 mb-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="pro-card rounded-2xl p-5 flex items-center gap-3">
            <Truck className="text-blue-600 shrink-0" size={26} />
            <div>
              <p className="font-bold text-slate-900">Free Delivery & Pickup</p>
              <p className="text-xs text-slate-500">Scheduled around your move-in date</p>
            </div>
          </div>
          <div className="pro-card rounded-2xl p-5 flex items-center gap-3">
            <ShieldCheck className="text-emerald-600 shrink-0" size={26} />
            <div>
              <p className="font-bold text-slate-900">100% Refundable Deposit</p>
              <p className="text-xs text-slate-500">Returned after quality check at pickup</p>
            </div>
          </div>
          <div className="pro-card rounded-2xl p-5 flex items-center gap-3">
            <HeartHandshake className="text-indigo-600 shrink-0" size={26} />
            <div>
              <p className="font-bold text-slate-900">Free Maintenance Support</p>
              <p className="text-xs text-slate-500">Raise requests anytime from Profile</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Categories Split */}
      <section className="max-w-7xl mx-auto py-8 px-4">
        <h2 className="text-3xl font-extrabold mb-8 text-center text-slate-900">
          Shop by Main Category
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link
            to="/products?category=Furniture"
            className="pro-card rounded-3xl p-8 hover:shadow-2xl transition flex items-center justify-between bg-gradient-to-br from-blue-50/90 to-white"
          >
            <div>
              <h3 className="text-2xl font-extrabold text-blue-700">Furniture</h3>
              <p className="text-slate-600 mt-2">
                Beds, Sofas, Wardrobes, Dining Tables, Study Tables & more
              </p>
              <span className="inline-block mt-4 text-sm font-semibold text-blue-600">
                Explore Furniture →
              </span>
            </div>
            <span className="text-5xl">🛋️</span>
          </Link>

          <Link
            to="/products?category=Appliances"
            className="pro-card rounded-3xl p-8 hover:shadow-2xl transition flex items-center justify-between bg-gradient-to-br from-emerald-50/90 to-white"
          >
            <div>
              <h3 className="text-2xl font-extrabold text-emerald-700">Appliances</h3>
              <p className="text-slate-600 mt-2">
                Fridges, Washing Machines, Smart TVs, ACs, Microwaves & more
              </p>
              <span className="inline-block mt-4 text-sm font-semibold text-emerald-600">
                Explore Appliances →
              </span>
            </div>
            <span className="text-5xl">🔌</span>
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto py-12 px-4">
        <h2 className="text-3xl font-extrabold text-center mb-10 text-slate-900">
          How Renting Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="pro-card rounded-2xl p-6">
            <div className="text-4xl mb-3">🔍</div>
            <h3 className="font-bold text-lg text-slate-900">1. Pick Your Products</h3>
            <p className="text-slate-500 text-sm mt-1">
              Choose furniture & appliances, save to wishlist, and select tenure (3–36 months).
            </p>
          </div>
          <div className="pro-card rounded-2xl p-6">
            <div className="text-4xl mb-3">🚚</div>
            <h3 className="font-bold text-lg text-slate-900">2. Schedule Delivery</h3>
            <p className="text-slate-500 text-sm mt-1">
              Enter your address & delivery date at checkout. We deliver and install.
            </p>
          </div>
          <div className="pro-card rounded-2xl p-6">
            <div className="text-4xl mb-3">🛠️</div>
            <h3 className="font-bold text-lg text-slate-900">3. Manage & Return</h3>
            <p className="text-slate-500 text-sm mt-1">
              Request maintenance, schedule returns, and get your deposit refunded via Profile.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;