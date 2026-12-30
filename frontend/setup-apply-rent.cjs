const fs = require('fs');
const path = require('path');

const base = __dirname;
const src = path.join(base, 'src');
['pages', 'components', 'context'].forEach((d) =>
  fs.mkdirSync(path.join(src, d), { recursive: true })
);

const files = {
  'src/pages/ApplyRent.jsx': `// @ts-nocheck
/* eslint-disable */
import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000';

const ApplyRent = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedProductId = searchParams.get('product') || '';

  const [products, setProducts] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [form, setForm] = useState({
    product: preselectedProductId,
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    occupation: 'Working Professional',
    organization: '',
    address: '',
    city: '',
    pincode: '',
    tenureMonths: 12,
    idProofType: 'Aadhaar Card',
    idProofNumber: '',
    idProofFile: '',
    additionalNotes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const token = user?.token;

  useEffect(() => {
    axios.get(API + '/api/products').then((res) => setProducts(res.data || []));
    if (token) {
      axios
        .get(API + '/api/applications/my', {
          headers: { Authorization: 'Bearer ' + token },
        })
        .then((res) => setMyApps(res.data || []))
        .catch((err) => console.error(err));
    }
  }, [token]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setMessage({ text: 'File too large. Max 4MB allowed.', type: 'error' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, idProofFile: reader.result }));
      setMessage({ text: '', type: '' });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setMessage({ text: 'Please login first to submit a rental application.', type: 'error' });
      return;
    }
    if (!form.idProofFile) {
      setMessage({ text: 'Please upload your ID proof document.', type: 'error' });
      return;
    }

    setSubmitting(true);
    setMessage({ text: '', type: '' });

    try {
      const selectedProd = products.find((p) => p._id === form.product);
      await axios.post(
        API + '/api/applications',
        {
          ...form,
          productName: selectedProd ? selectedProd.name : 'General Rental Request',
        },
        { headers: { Authorization: 'Bearer ' + token } }
      );
      setMessage({ text: 'Rental application submitted successfully!', type: 'success' });
      setForm((prev) => ({
        ...prev,
        idProofNumber: '',
        idProofFile: '',
        additionalNotes: '',
      }));
      const res = await axios.get(API + '/api/applications/my', {
        headers: { Authorization: 'Bearer ' + token },
      });
      setMyApps(res.data || []);
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || 'Failed to submit application',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <h1 className="text-2xl font-bold mb-2">Login Required</h1>
        <p className="text-slate-600 mb-4">Please login to apply for a rental plan.</p>
        <Link
          to="/login"
          className="inline-block bg-blue-600 text-white px-6 py-2.5 rounded-full font-semibold"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
          <FileText className="text-blue-600" /> Rental Application & KYC Upload
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Submit your rental application with ID proof to get verified for furniture & appliance rentals.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-2 pro-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Applicant Details</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-600">Full Name *</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full border rounded-xl p-2.5 mt-1"
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border rounded-xl p-2.5 mt-1"
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">Phone *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile"
                className="w-full border rounded-xl p-2.5 mt-1"
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">Occupation</label>
              <select
                value={form.occupation}
                onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                className="w-full border rounded-xl p-2.5 mt-1 bg-white"
              >
                <option>Student</option>
                <option>Working Professional</option>
                <option>Other</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-slate-600">College / Company Name</label>
              <input
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                placeholder="e.g., VIT / Infosys / TCS"
                className="w-full border rounded-xl p-2.5 mt-1"
              />
            </div>
          </div>

          <h2 className="text-lg font-bold text-slate-900 pt-2">Rental Requirement</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-600">Select Product (Optional)</label>
              <select
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
                className="w-full border rounded-xl p-2.5 mt-1 bg-white"
              >
                <option value="">-- General / Combo Rental Request --</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.category})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm text-slate-600">Preferred Tenure (Months) *</label>
              <select
                value={form.tenureMonths}
                onChange={(e) => setForm({ ...form, tenureMonths: Number(e.target.value) })}
                className="w-full border rounded-xl p-2.5 mt-1 bg-white"
              >
                {[3, 6, 12, 24, 36].map((m) => (
                  <option key={m} value={m}>
                    {m} Months
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-slate-600">Current Address *</label>
              <input
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Flat / Street / Area"
                className="w-full border rounded-xl p-2.5 mt-1"
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">City *</label>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full border rounded-xl p-2.5 mt-1"
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">Pincode *</label>
              <input
                required
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="w-full border rounded-xl p-2.5 mt-1"
              />
            </div>
          </div>

          <h2 className="text-lg font-bold text-slate-900 pt-2">ID Proof Upload (KYC)</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-600">ID Type *</label>
              <select
                value={form.idProofType}
                onChange={(e) => setForm({ ...form, idProofType: e.target.value })}
                className="w-full border rounded-xl p-2.5 mt-1 bg-white"
              >
                <option>Aadhaar Card</option>
                <option>PAN Card</option>
                <option>Passport</option>
                <option>Student ID</option>
                <option>Driving License</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-slate-600">ID Number *</label>
              <input
                required
                value={form.idProofNumber}
                onChange={(e) => setForm({ ...form, idProofNumber: e.target.value })}
                placeholder="Enter ID number"
                className="w-full border rounded-xl p-2.5 mt-1"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-slate-600 block mb-1">
              Upload ID Proof Document (Image) *
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-blue-300 rounded-2xl p-6 bg-blue-50/50 cursor-pointer hover:bg-blue-50 transition">
              <Upload className="text-blue-600 mb-2" size={26} />
              <span className="text-sm font-semibold text-blue-700">
                Click to upload ID proof image
              </span>
              <span className="text-xs text-slate-500 mt-1">JPG, PNG, WebP (Max 4MB)</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
            {form.idProofFile && (
              <div className="mt-3">
                <p className="text-xs text-emerald-700 font-medium mb-1">Uploaded Preview:</p>
                <img
                  src={form.idProofFile}
                  alt="ID Proof"
                  className="h-36 rounded-xl border object-contain bg-white p-1"
                />
              </div>
            )}
          </div>

          <div>
            <label className="text-sm text-slate-600">Additional Notes</label>
            <textarea
              rows="2"
              value={form.additionalNotes}
              onChange={(e) => setForm({ ...form, additionalNotes: e.target.value })}
              placeholder="Move-in date, special requirements..."
              className="w-full border rounded-xl p-2.5 mt-1"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold hover:opacity-95 disabled:opacity-50"
          >
            {submitting ? 'Submitting Application...' : 'Submit Rental Application'}
          </button>

          {message.text && (
            <div
              className={
                'p-3 rounded-xl text-sm font-medium flex items-center gap-2 ' +
                (message.type === 'error'
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-emerald-50 text-emerald-700')
              }
            >
              {message.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              {message.text}
            </div>
          )}
        </form>

        <div className="pro-card rounded-2xl p-5 h-fit">
          <h2 className="text-lg font-bold text-slate-900 mb-3">
            My Applications ({myApps.length})
          </h2>
          {myApps.length === 0 ? (
            <p className="text-sm text-slate-500">No applications submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {myApps.map((a) => (
                <div key={a._id} className="border rounded-xl p-3 bg-white">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-sm text-slate-900 truncate">
                      {a.productName}
                    </span>
                    <span
                      className={
                        'text-[11px] font-bold px-2 py-0.5 rounded-full ' +
                        (a.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : a.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700')
                      }
                    >
                      {a.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {a.tenureMonths} months • {a.idProofType}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Applied: {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                  {a.adminNote && (
                    <p className="text-xs text-slate-700 mt-2 bg-slate-50 p-2 rounded-lg">
                      <strong>Admin Note:</strong> {a.adminNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyRent;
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
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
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
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
`,
};

Object.entries(files).forEach(([rel, content]) => {
  const full = path.join(base, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log('Wrote frontend:', rel);
});

console.log('Frontend ApplyRent files written!');