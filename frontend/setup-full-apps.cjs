const fs = require('fs');
const path = require('path');

const base = __dirname;
const src = path.join(base, 'src');
['pages', 'components', 'context'].forEach((d) =>
  fs.mkdirSync(path.join(src, d), { recursive: true })
);

const files = {};

files['src/pages/ApplyRent.jsx'] = `// @ts-nocheck
/* eslint-disable */
import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FileText, Upload, CheckCircle2, AlertCircle, Image as ImageIcon, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000';
const FALLBACK = 'https://placehold.co/400x300/1e40af/ffffff?text=RentEase';

const ApplyRent = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedProductId = searchParams.get('product') || '';

  const [products, setProducts] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [form, setForm] = useState({
    product: preselectedProductId,
    productName: '',
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    occupation: 'Working Professional',
    organization: '',
    address: '',
    city: '',
    pincode: '',
    tenureMonths: 12,
    itemImage: '',
    itemSpecs: '',
    idProofType: 'Aadhaar Card',
    idProofNumber: '',
    idProofFile: '',
    additionalNotes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const token = user?.token;

  const loadMyApps = async () => {
    if (!token) return;
    try {
      const res = await axios.get(API + '/api/applications/my', {
        headers: { Authorization: 'Bearer ' + token },
      });
      setMyApps(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    axios.get(API + '/api/products').then((res) => setProducts(res.data || []));
    loadMyApps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const selectedProduct = products.find((p) => p._id === form.product);

  const readFileAsDataUrl = (file, onDone) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setMessage({ text: 'File too large. Max 4MB allowed.', type: 'error' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => onDone(reader.result);
    reader.readAsDataURL(file);
  };

  const handleItemImageUpload = (e) => {
    const file = e.target.files?.[0];
    readFileAsDataUrl(file, (res) =>
      setForm((prev) => ({ ...prev, itemImage: res }))
    );
  };

  const handleIdProofUpload = (e) => {
    const file = e.target.files?.[0];
    readFileAsDataUrl(file, (res) => {
      setForm((prev) => ({ ...prev, idProofFile: res }));
      setMessage({ text: '', type: '' });
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setMessage({ text: 'Please login first to submit a rental application.', type: 'error' });
      return;
    }
    if (!form.itemImage && !selectedProduct) {
      setMessage({
        text: 'Please select a catalog product OR upload a picture of the product/table you want to rent.',
        type: 'error',
      });
      return;
    }
    if (!form.idProofFile) {
      setMessage({ text: 'Please upload your ID proof document (KYC).', type: 'error' });
      return;
    }

    setSubmitting(true);
    setMessage({ text: '', type: '' });

    try {
      const finalItemImage =
        form.itemImage || (selectedProduct ? selectedProduct.image : '');
      const finalProductName = selectedProduct
        ? selectedProduct.name
        : form.productName.trim() || 'Custom Product Request';

      await axios.post(
        API + '/api/applications',
        {
          ...form,
          productName: finalProductName,
          itemImage: finalItemImage,
        },
        { headers: { Authorization: 'Bearer ' + token } }
      );

      setMessage({ text: 'Rental application submitted! Waiting for Admin approval.', type: 'success' });
      setForm((prev) => ({
        ...prev,
        itemImage: '',
        itemSpecs: '',
        productName: '',
        idProofNumber: '',
        idProofFile: '',
        additionalNotes: '',
      }));
      loadMyApps();
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || 'Failed to submit application',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookApproved = async (appId) => {
    const date = prompt('Enter preferred delivery date (YYYY-MM-DD):', new Date().toISOString().slice(0, 10));
    if (!date) return;
    try {
      await axios.post(
        API + '/api/applications/' + appId + '/book',
        {
          deliveryDate: date,
          deliveryAddress: form.address
            ? form.address + ', ' + form.city + ' - ' + form.pincode
            : 'Saved Profile Address',
        },
        { headers: { Authorization: 'Bearer ' + token } }
      );
      alert('Rental order created! Redirecting to your Profile orders.');
      navigate('/profile');
    } catch (err) {
      alert(err.response?.data?.message || 'Booking failed');
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <h1 className="text-2xl font-bold mb-2">Login Required</h1>
        <p className="text-slate-600 mb-4">Please login to apply for a rental plan.</p>
        <Link
          to="/login?redirect=/apply-rent"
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
          <FileText className="text-blue-600" /> Rental Application & Item / KYC Upload
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Select a product or upload a picture of the table/item you want, submit your ID proof for KYC, and book after Admin approval.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-2 pro-card rounded-2xl p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900">1. Applicant Details</h2>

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

          <h2 className="text-lg font-bold text-slate-900 pt-2">2. Product / Item You Want</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-600">Choose from Catalog (Optional)</label>
              <select
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
                className="w-full border rounded-xl p-2.5 mt-1 bg-white"
              >
                <option value="">-- Custom / Upload Picture Below --</option>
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
                  <option key={m} value={m}>{m} Months</option>
                ))}
              </select>
            </div>

            {!selectedProduct && (
              <div className="sm:col-span-2">
                <label className="text-sm text-slate-600">Item Name / Title *</label>
                <input
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                  placeholder="e.g., Wooden Study Table with Drawer"
                  className="w-full border rounded-xl p-2.5 mt-1"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="text-sm text-slate-600 block mb-1">
                Upload Picture of the Table / Product You Want *
              </label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-300 rounded-2xl p-5 bg-indigo-50/40 cursor-pointer hover:bg-indigo-50 transition">
                <ImageIcon className="text-indigo-600 mb-1.5" size={26} />
                <span className="text-sm font-semibold text-indigo-700">
                  Click to upload product / table picture
                </span>
                <span className="text-xs text-slate-500 mt-1">JPG, PNG (Max 4MB)</span>
                <input type="file" accept="image/*" onChange={handleItemImageUpload} className="hidden" />
              </label>

              <div className="mt-3 flex items-center gap-4">
                {(form.itemImage || selectedProduct) && (
                  <img
                    src={form.itemImage || selectedProduct?.image || FALLBACK}
                    alt="Requested item"
                    className="h-28 w-40 object-cover rounded-xl border bg-white"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = FALLBACK;
                    }}
                  />
                )}
                <div className="text-xs text-slate-500">
                  {selectedProduct && (
                    <p>
                      Selected catalog item: <strong>{selectedProduct.name}</strong> (Deposit ₹
                      {selectedProduct.securityDeposit})
                    </p>
                  )}
                  {form.itemImage && <p className="text-emerald-700 font-medium">Custom picture uploaded ✅</p>}
                </div>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm text-slate-600">Item Details / Custom Requirement</label>
              <textarea
                rows="2"
                value={form.itemSpecs}
                onChange={(e) => setForm({ ...form, itemSpecs: e.target.value })}
                placeholder="Dimensions, color, combo items needed, etc."
                className="w-full border rounded-xl p-2.5 mt-1"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm text-slate-600">Delivery Address *</label>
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

          <h2 className="text-lg font-bold text-slate-900 pt-2">3. ID Proof Upload (KYC)</h2>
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
            <label className="text-sm text-slate-600 block mb-1">Upload ID Proof Document (Image) *</label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-blue-300 rounded-2xl p-5 bg-blue-50/50 cursor-pointer hover:bg-blue-50 transition">
              <Upload className="text-blue-600 mb-1.5" size={24} />
              <span className="text-sm font-semibold text-blue-700">Click to upload ID proof</span>
              <span className="text-xs text-slate-500 mt-1">JPG, PNG (Max 4MB)</span>
              <input type="file" accept="image/*" onChange={handleIdProofUpload} className="hidden" />
            </label>
            {form.idProofFile && (
              <img
                src={form.idProofFile}
                alt="ID Proof Preview"
                className="mt-3 h-28 rounded-xl border object-contain bg-white p-1"
              />
            )}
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
          <h2 className="text-lg font-bold text-slate-900 mb-3">My Applications ({myApps.length})</h2>
          {myApps.length === 0 ? (
            <p className="text-sm text-slate-500">No applications submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {myApps.map((a) => (
                <div key={a._id} className="border rounded-xl p-3 bg-white space-y-2">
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
                  {a.itemImage && (
                    <img
                      src={a.itemImage}
                      alt={a.productName}
                      className="w-full h-24 object-cover rounded-lg border"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = FALLBACK;
                      }}
                    />
                  )}
                  <p className="text-xs text-slate-500">
                    {a.tenureMonths} months • {a.idProofType}
                  </p>
                  {a.itemSpecs && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded">
                      <strong>Specs:</strong> {a.itemSpecs}
                    </p>
                  )}
                  {a.adminNote && (
                    <p className="text-xs text-slate-700 bg-slate-100 p-2 rounded">
                      <strong>Admin:</strong> {a.adminNote}
                    </p>
                  )}

                  {a.status === 'Approved' && !a.orderCreated && (
                    <button
                      onClick={() => handleBookApproved(a._id)}
                      className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 text-white py-2 rounded-lg text-xs font-bold hover:bg-emerald-700"
                    >
                      <Truck size={14} /> Confirm Delivery & Start Rental
                    </button>
                  )}
                  {a.orderCreated && (
                    <p className="text-[11px] text-emerald-700 font-semibold">
                      ✅ Rental order created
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
`;

files['src/pages/Admin.jsx'] = `// @ts-nocheck
/* eslint-disable */
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  PackagePlus,
  Trash2,
  Image as ImageIcon,
  Boxes,
  PlusCircle,
  ClipboardList,
  FileCheck2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000';
const FALLBACK = 'https://placehold.co/400x300/1e40af/ffffff?text=RentEase';

const Admin = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('applications');

  const [form, setForm] = useState({
    name: '',
    category: 'Furniture',
    subCategory: 'Bed',
    description: '',
    securityDeposit: '',
    stock: '10',
    image: '',
    rent3: '899',
    rent6: '749',
    rent12: '599',
    rent24: '549',
    rent36: '499',
  });
  const [imageMode, setImageMode] = useState('url');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', type: '' });

  const headers = user ? { headers: { Authorization: 'Bearer ' + user.token } } : {};

  const loadAdminData = async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const [sRes, oRes, pRes, aRes] = await Promise.all([
        axios.get(API + '/api/admin/stats', headers),
        axios.get(API + '/api/admin/orders', headers),
        axios.get(API + '/api/products'),
        axios.get(API + '/api/applications', headers),
      ]);
      setStats(sRes.data || {});
      setOrders(oRes.data || []);
      setProducts(pRes.data || []);
      setApplications(aRes.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setFeedback({ text: 'Image too large (max 3MB)', type: 'error' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setForm((prev) => ({ ...prev, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setFeedback({ text: '', type: '' });
    if (!form.image) {
      setFeedback({ text: 'Please upload an image or paste an image URL.', type: 'error' });
      return;
    }

    const tenurePricing = [
      { months: 3, monthlyRent: Number(form.rent3) },
      { months: 6, monthlyRent: Number(form.rent6) },
      { months: 12, monthlyRent: Number(form.rent12) },
      { months: 24, monthlyRent: Number(form.rent24) },
      { months: 36, monthlyRent: Number(form.rent36) },
    ].filter((t) => t.monthlyRent > 0);

    setSubmitting(true);
    try {
      await axios.post(
        API + '/api/products',
        {
          name: form.name.trim(),
          category: form.category,
          subCategory: form.subCategory.trim() || form.category,
          description: form.description.trim(),
          securityDeposit: Number(form.securityDeposit),
          stock: Number(form.stock),
          image: form.image,
          tenurePricing,
        },
        headers
      );
      setFeedback({ text: 'Product added successfully! ✅', type: 'success' });
      setForm({
        name: '',
        category: 'Furniture',
        subCategory: 'Bed',
        description: '',
        securityDeposit: '',
        stock: '10',
        image: '',
        rent3: '899',
        rent6: '749',
        rent12: '599',
        rent24: '549',
        rent36: '499',
      });
      loadAdminData();
    } catch (err) {
      setFeedback({ text: err.response?.data?.message || 'Failed', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await axios.delete(API + '/api/products/' + id, headers);
    setProducts((prev) => prev.filter((p) => p._id !== id));
  };

  const updateStatus = async (id, status) => {
    await axios.put(API + '/api/admin/orders/' + id + '/status', { status }, headers);
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
  };

  const handleAppStatus = async (id, status) => {
    let monthlyRent;
    let securityDeposit;
    if (status === 'Approved') {
      const r = prompt('Set monthly rent for this approved item (₹):', '699');
      if (r) monthlyRent = Number(r);
      const d = prompt('Set refundable security deposit (₹):', '1000');
      if (d) securityDeposit = Number(d);
    }
    const adminNote =
      status === 'Rejected'
        ? prompt('Reason for rejection (optional):') || 'Documents unclear'
        : status === 'Approved'
        ? 'KYC Verified & Approved'
        : '';
    await axios.put(
      API + '/api/applications/' + id + '/status',
      { status, adminNote, monthlyRent, securityDeposit },
      headers
    );
    loadAdminData();
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <h1 className="text-2xl font-bold mb-2">Admin Access Only</h1>
        <p className="text-slate-600">Login with admin@rentease.com / admin123</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">
            Review rental applications (with item pictures & KYC), add products, and manage orders.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <TabBtn active={activeTab === 'applications'} onClick={() => setActiveTab('applications')}>
            <FileCheck2 size={16} /> Applications ({applications.length})
          </TabBtn>
          <TabBtn active={activeTab === 'add'} onClick={() => setActiveTab('add')}>
            <PackagePlus size={16} /> Add Product
          </TabBtn>
          <TabBtn active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')}>
            <Boxes size={16} /> Inventory ({products.length})
          </TabBtn>
          <TabBtn active={activeTab === 'orders'} onClick={() => setActiveTab('orders')}>
            <ClipboardList size={16} /> Orders ({orders.length})
          </TabBtn>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatCard label="Users" value={stats.totalUsers} />
        <StatCard label="Products" value={stats.totalProducts} />
        <StatCard label="Active Rentals" value={stats.activeRentals} />
        <StatCard label="Total Orders" value={stats.totalOrders} />
        <StatCard label="MRR (₹)" value={stats.mrr} />
      </div>

      {activeTab === 'applications' && (
        <div className="pro-card rounded-2xl p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">
            Submitted Rental Applications, Item Pictures & KYC
          </h2>
          {applications.length === 0 ? (
            <p className="text-slate-500">No rental applications submitted yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {applications.map((a) => (
                <div key={a._id} className="border rounded-2xl p-4 bg-white space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-slate-900">{a.fullName}</h3>
                      <p className="text-xs text-slate-500">
                        {a.email} • {a.phone}
                      </p>
                    </div>
                    <span
                      className={
                        'text-xs font-bold px-2.5 py-0.5 rounded-full ' +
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

                  <div className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl space-y-1">
                    <p><strong>Requested Product:</strong> {a.productName}</p>
                    <p><strong>Tenure:</strong> {a.tenureMonths} months</p>
                    {a.itemSpecs && <p><strong>Specs / Custom Need:</strong> {a.itemSpecs}</p>}
                    <p><strong>Occupation:</strong> {a.occupation} {a.organization ? '(' + a.organization + ')' : ''}</p>
                    <p><strong>Address:</strong> {a.address}, {a.city} - {a.pincode}</p>
                    <p><strong>ID Proof:</strong> {a.idProofType} — {a.idProofNumber}</p>
                    {a.additionalNotes && <p><strong>Notes:</strong> {a.additionalNotes}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1">Requested Item Picture:</p>
                      {a.itemImage ? (
                        <a href={a.itemImage} target="_blank" rel="noreferrer">
                          <img
                            src={a.itemImage}
                            alt="Requested Item"
                            className="h-28 w-full rounded-lg border object-cover bg-slate-50"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = FALLBACK;
                            }}
                          />
                        </a>
                      ) : (
                        <p className="text-xs text-slate-400">No image</p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1">KYC ID Proof:</p>
                      <a href={a.idProofFile} target="_blank" rel="noreferrer">
                        <img
                          src={a.idProofFile}
                          alt="ID Proof"
                          className="h-28 w-full rounded-lg border object-contain bg-slate-50 p-1"
                        />
                      </a>
                    </div>
                  </div>

                  {a.status === 'Pending' ? (
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => handleAppStatus(a._id, 'Approved')}
                        className="flex-1 flex items-center justify-center gap-1 bg-emerald-600 text-white py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700"
                      >
                        <CheckCircle2 size={16} /> Approve
                      </button>
                      <button
                        onClick={() => handleAppStatus(a._id, 'Rejected')}
                        className="flex-1 flex items-center justify-center gap-1 bg-rose-600 text-white py-2 rounded-xl text-sm font-semibold hover:bg-rose-700"
                      >
                        <XCircle size={16} /> Reject
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 pt-1">
                      <strong>Admin Note:</strong> {a.adminNote || '—'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'add' && (
        <div className="pro-card rounded-2xl p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <PlusCircle className="text-blue-600" size={22} /> Add New Product to Website
          </h2>
          <form onSubmit={handleAddProduct} className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Product Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border rounded-xl p-2.5 mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border rounded-xl p-2.5 mt-1 bg-white"
                  >
                    <option value="Furniture">Furniture</option>
                    <option value="Appliances">Appliances</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Sub-Category</label>
                  <input
                    value={form.subCategory}
                    onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
                    className="w-full border rounded-xl p-2.5 mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Security Deposit (₹) *</label>
                  <input
                    type="number"
                    required
                    value={form.securityDeposit}
                    onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })}
                    className="w-full border rounded-xl p-2.5 mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Stock *</label>
                  <input
                    type="number"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full border rounded-xl p-2.5 mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <textarea
                  rows="2"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border rounded-xl p-2.5 mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Monthly Rent (₹) *</label>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    ['rent3', '3 mo'],
                    ['rent6', '6 mo'],
                    ['rent12', '12 mo'],
                    ['rent24', '24 mo'],
                    ['rent36', '36 mo'],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <span className="text-[11px] text-slate-500 block text-center mb-1">{label}</span>
                      <input
                        type="number"
                        min="1"
                        required
                        value={form[key]}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        className="w-full border rounded-lg p-2 text-sm text-center"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={
                    'px-4 py-1.5 rounded-full text-sm font-semibold border ' +
                    (imageMode === 'url'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-300')
                  }
                >
                  Image URL
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('upload')}
                  className={
                    'px-4 py-1.5 rounded-full text-sm font-semibold border ' +
                    (imageMode === 'upload'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-300')
                  }
                >
                  Upload from PC
                </button>
              </div>

              {imageMode === 'url' ? (
                <input
                  value={form.image.startsWith('data:') ? '' : form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://images.pexels.com/..."
                  className="w-full border rounded-xl p-2.5"
                />
              ) : (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-blue-300 rounded-2xl p-6 bg-blue-50/50 cursor-pointer">
                  <ImageIcon className="text-blue-600 mb-2" size={28} />
                  <span className="text-sm font-semibold text-blue-700">Click to upload image</span>
                  <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                </label>
              )}

              <div className="h-52 w-full rounded-2xl overflow-hidden border bg-slate-100 flex items-center justify-center">
                {form.image ? (
                  <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-slate-400 text-sm">No image selected</span>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold"
              >
                {submitting ? 'Adding...' : 'Add Product to Website'}
              </button>

              {feedback.text && (
                <p
                  className={
                    'text-sm font-medium ' +
                    (feedback.type === 'error' ? 'text-rose-600' : 'text-emerald-600')
                  }
                >
                  {feedback.text}
                </p>
              )}
            </div>
          </form>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="pro-card rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4">Current Inventory</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p._id} className="border rounded-2xl overflow-hidden bg-white">
                <img
                  src={p.image || FALLBACK}
                  alt={p.name}
                  className="h-40 w-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = FALLBACK;
                  }}
                />
                <div className="p-4">
                  <h3 className="font-bold">{p.name}</h3>
                  <p className="text-xs text-slate-500">
                    {p.category} • Stock: {p.stock}
                  </p>
                  <button
                    onClick={() => handleDelete(p._id)}
                    className="mt-3 w-full flex items-center justify-center gap-1 text-sm bg-rose-50 text-rose-600 py-2 rounded-xl font-semibold"
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="pro-card rounded-2xl p-6 overflow-x-auto">
          <h2 className="text-xl font-bold mb-4">Manage Orders</h2>
          <table className="w-full bg-white rounded-lg">
            <thead className="bg-slate-100">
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
                  <td className="p-3 font-mono text-sm">#{o._id.slice(-6)}</td>
                  <td className="p-3">{o.user?.name}</td>
                  <td className="p-3 font-semibold">₹{o.totalMonthlyRent}</td>
                  <td className="p-3">{o.status}</td>
                  <td className="p-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                      className="border rounded-lg p-1.5 text-sm bg-white"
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
      )}
    </div>
  );
};

const StatCard = ({ label, value }) => (
  <div className="pro-card rounded-xl p-4">
    <p className="text-xs text-slate-500 font-medium">{label}</p>
    <p className="text-2xl font-extrabold text-slate-900 mt-1">{value ?? '—'}</p>
  </div>
);

const TabBtn = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={
      'flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border transition ' +
      (active
        ? 'bg-blue-600 text-white border-blue-600 shadow'
        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50')
    }
  >
    {children}
  </button>
);

export default Admin;
`;

files['src/pages/Profile.jsx'] = `// @ts-nocheck
/* eslint-disable */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Mail,
  Phone,
  MapPin,
  Save,
  Package,
  RotateCcw,
  Wrench,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000';
const FALLBACK = 'https://placehold.co/120x120/1e40af/ffffff?text=R';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: { street: '', city: '', state: '', pincode: '' },
  });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [tab, setTab] = useState('active');

  const token = user?.token;
  const headers = { headers: { Authorization: 'Bearer ' + token } };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let cancelled = false;

    const load = async () => {
      try {
        const [profRes, ordRes] = await Promise.all([
          axios.get(API + '/api/auth/profile', headers),
          axios.get(API + '/api/orders/myorders', headers),
        ]);
        if (cancelled) return;
        const d = profRes.data;
        setProfile({
          name: d.name || '',
          email: d.email || '',
          phone: d.phone || '',
          address: {
            street: d.address?.street || '',
            city: d.address?.city || '',
            state: d.address?.state || '',
            pincode: d.address?.pincode || '',
          },
        });
        setOrders(ordRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchOrdersOnly = async () => {
    if (!token) return;
    try {
      const { data } = await axios.get(API + '/api/orders/myorders', headers);
      setOrders(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });
    try {
      const { data } = await axios.put(
        API + '/api/auth/profile',
        { name: profile.name, phone: profile.phone, address: profile.address },
        headers
      );
      updateUser({ name: data.name, phone: data.phone, address: data.address });
      setMessage({ text: 'Profile updated successfully ✅', type: 'success' });
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || 'Update failed',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const requestMaintenance = async (orderId) => {
    const issue = prompt('Describe the issue:');
    if (!issue) return;
    try {
      await axios.post(API + '/api/orders/' + orderId + '/maintenance', { issue }, headers);
      alert('Maintenance request raised');
      fetchOrdersOnly();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not raise request');
    }
  };

  const requestReturn = async (orderId) => {
    if (!window.confirm('Request return for this order?')) return;
    const note = prompt('Any pickup/damage note (optional):') || '';
    try {
      await axios.post(API + '/api/orders/' + orderId + '/return', { note }, headers);
      alert('Return requested successfully');
      fetchOrdersOnly();
    } catch (err) {
      alert(err.response?.data?.message || 'Return request failed');
    }
  };

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center">
        <p className="mb-2">Please login to view your profile and orders.</p>
        <Link to="/login" className="text-blue-600 underline">
          Go to Login
        </Link>
      </div>
    );
  }

  if (loading) return <p className="p-10 text-center">Loading profile...</p>;

  const activeOrders = orders.filter(
    (o) => !['Returned', 'Cancelled'].includes(o.status) && !o.returnInfo?.requested
  );
  const historyOrders = orders.filter(
    (o) => ['Returned', 'Cancelled'].includes(o.status) || o.returnInfo?.requested
  );
  const maintenanceList = orders.flatMap((o) =>
    (o.maintenanceRequests || []).map((m) => ({
      ...m,
      orderId: o._id,
      productNames: o.items.map((i) => i.product?.name || i.name || 'Item').join(', '),
    }))
  );

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="pro-card rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center gap-6 mb-6">
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center text-3xl font-bold shrink-0 shadow-lg">
          {(profile.name || 'U').charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold text-slate-900">{profile.name || 'User'}</h1>
          <p className="flex items-center gap-2 text-slate-600 mt-1">
            <Mail size={16} /> {profile.email}
          </p>
          <p className="flex items-center gap-2 text-slate-600 mt-1">
            <Phone size={16} /> {profile.phone || 'Not added'}
          </p>
          <p className="flex items-center gap-2 text-slate-600 mt-1">
            <MapPin size={16} />
            {profile.address.street
              ? profile.address.street + ', ' + profile.address.city + ', ' + profile.address.state + ' - ' + profile.address.pincode
              : 'Address not added'}
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
          <Stat label="Total Orders" value={orders.length} icon={<Package size={16} />} />
          <Stat label="Active" value={activeOrders.length} icon={<Clock size={16} />} />
          <Stat label="Returns" value={historyOrders.length} icon={<RotateCcw size={16} />} />
          <Stat label="Maintenance" value={maintenanceList.length} icon={<Wrench size={16} />} />
        </div>
      </div>

      <form onSubmit={saveProfile} className="pro-card rounded-2xl p-6 mb-8">
        <h2 className="text-lg font-bold mb-4 text-slate-900">Personal Details</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-slate-600">Full Name</label>
            <input
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              className="w-full border border-slate-300 rounded-xl p-2.5 mt-1 bg-white"
              required
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Email (read-only)</label>
            <input
              value={profile.email}
              readOnly
              className="w-full border border-slate-200 rounded-xl p-2.5 mt-1 bg-slate-100 text-slate-500"
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Phone</label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              className="w-full border border-slate-300 rounded-xl p-2.5 mt-1 bg-white"
              placeholder="10-digit mobile"
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Pincode</label>
            <input
              value={profile.address.pincode}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  address: { ...p.address, pincode: e.target.value },
                }))
              }
              className="w-full border border-slate-300 rounded-xl p-2.5 mt-1 bg-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm text-slate-600">Street Address</label>
            <input
              value={profile.address.street}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  address: { ...p.address, street: e.target.value },
                }))
              }
              className="w-full border border-slate-300 rounded-xl p-2.5 mt-1 bg-white"
              placeholder="House / Flat / Street"
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">City</label>
            <input
              value={profile.address.city}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  address: { ...p.address, city: e.target.value },
                }))
              }
              className="w-full border border-slate-300 rounded-xl p-2.5 mt-1 bg-white"
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">State</label>
            <input
              value={profile.address.state}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  address: { ...p.address, state: e.target.value },
                }))
              }
              className="w-full border border-slate-300 rounded-xl p-2.5 mt-1 bg-white"
            />
          </div>
        </div>
        <div className="flex items-center gap-4 mt-5">
          <button
            disabled={saving}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:opacity-95 disabled:opacity-50 shadow"
          >
            <Save size={16} /> {saving ? 'Saving...' : 'Save Details'}
          </button>
          {message.text && (
            <span
              className={
                'text-sm font-medium ' +
                (message.type === 'error' ? 'text-rose-600' : 'text-emerald-600')
              }
            >
              {message.text}
            </span>
          )}
        </div>
      </form>

      <div className="flex flex-wrap gap-2 mb-4">
        <TabButton active={tab === 'active'} onClick={() => setTab('active')}>
          Active Rentals ({activeOrders.length})
        </TabButton>
        <TabButton active={tab === 'history'} onClick={() => setTab('history')}>
          Returns & History ({historyOrders.length})
        </TabButton>
        <TabButton active={tab === 'maintenance'} onClick={() => setTab('maintenance')}>
          Maintenance ({maintenanceList.length})
        </TabButton>
      </div>

      {tab === 'active' && (
        <div>
          {activeOrders.length === 0 && (
            <p className="text-slate-500">
              No active rentals.{' '}
              <Link to="/products" className="text-blue-600 underline">
                Browse products
              </Link>
            </p>
          )}
          {activeOrders.map((o) => (
            <OrderCard
              key={o._id}
              order={o}
              onMaintenance={requestMaintenance}
              onReturn={requestReturn}
            />
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div>
          {historyOrders.length === 0 && <p className="text-slate-500">No returns or past orders yet.</p>}
          {historyOrders.map((o) => (
            <OrderCard
              key={o._id}
              order={o}
              onMaintenance={requestMaintenance}
              onReturn={requestReturn}
            />
          ))}
        </div>
      )}

      {tab === 'maintenance' && (
        <div>
          {maintenanceList.length === 0 && <p className="text-slate-500">No maintenance requests raised.</p>}
          {maintenanceList.map((m, idx) => (
            <div key={idx} className="pro-card rounded-xl p-4 mb-3 border-l-4 border-amber-500">
              <p className="font-semibold flex items-center gap-2">
                <Wrench size={16} /> {m.issue}
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Order #{m.orderId.slice(-6)} • {m.productNames}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Status: {m.status} • Raised {new Date(m.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Stat = ({ label, value, icon }) => (
  <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3 text-center">
    <div className="flex items-center justify-center gap-1 text-slate-500 text-xs font-medium">
      {icon}
      {label}
    </div>
    <p className="text-xl font-extrabold mt-1 text-slate-900">{value}</p>
  </div>
);

const TabButton = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={
      'px-4 py-2 rounded-full text-sm font-semibold border transition ' +
      (active
        ? 'bg-blue-600 text-white border-blue-600 shadow'
        : 'bg-white/80 text-slate-700 border-slate-300 hover:bg-white')
    }
  >
    {children}
  </button>
);

const OrderCard = ({ order, onMaintenance, onReturn }) => {
  const r = order.returnInfo || {};
  const returnStatus =
    r.status || (order.status === 'Returned' ? 'Completed' : r.requested ? 'Requested' : 'None');
  const isClosed = ['Returned', 'Cancelled'].includes(order.status);

  return (
    <div className="pro-card rounded-2xl p-5 mb-4">
      <div className="flex flex-wrap justify-between gap-2 items-start">
        <div>
          <p className="font-bold text-slate-900">Order #{order._id.slice(-6)}</p>
          <p className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
          <span className="inline-block mt-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
            {order.status}
          </span>
        </div>
        <div className="text-right">
          <p className="text-sm">
            Monthly: <strong className="text-blue-600">₹{order.totalMonthlyRent}</strong>
          </p>
          <p className="text-xs text-slate-500">
            Deposit: ₹{order.totalSecurityDeposit} (refundable)
          </p>
        </div>
      </div>

      <div className="mt-3 border-t border-slate-100 pt-3 space-y-2">
        {order.items.map((it) => {
          const img = it.product?.image || it.image || FALLBACK;
          const title = it.product?.name || it.name || 'Product';
          return (
            <div key={it._id} className="flex items-center justify-between text-sm py-1 gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={img}
                  alt={title}
                  className="w-12 h-12 rounded-lg object-cover border"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = FALLBACK;
                  }}
                />
                <span>
                  {title}{' '}
                  <span className="text-slate-400">
                    ({it.tenureMonths} months × {it.quantity})
                  </span>
                </span>
              </div>
              <span>₹{it.monthlyRent}/mo</span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl space-y-1">
        <p>
          <strong>Delivery:</strong> {new Date(order.deliveryDate).toLocaleDateString()}
        </p>
        <p>
          <strong>Address:</strong> {order.deliveryAddress}
        </p>
        {r.requested && (
          <p className="text-orange-700 flex items-start gap-1">
            <RotateCcw size={14} className="mt-0.5" />
            <span>
              <strong>Return:</strong> {returnStatus} • Requested{' '}
              {r.requestedAt ? new Date(r.requestedAt).toLocaleDateString() : ''} • Refund: ₹
              {r.refundAmount ?? order.totalSecurityDeposit}
              {r.note ? ' • Note: ' + r.note : ''}
            </span>
          </p>
        )}
        {order.maintenanceRequests?.length > 0 && (
          <p className="flex items-center gap-1">
            <CheckCircle2 size={14} /> <strong>Maintenance:</strong>{' '}
            {order.maintenanceRequests.length} request(s)
          </p>
        )}
      </div>

      {!isClosed && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => onMaintenance(order._id)}
            className="flex items-center gap-1 text-sm bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg font-medium"
          >
            <Wrench size={15} /> Request Maintenance
          </button>
          {!r.requested && (
            <button
              onClick={() => onReturn(order._id)}
              className="flex items-center gap-1 text-sm bg-orange-600 hover:bg-orange-700 text-white px-3 py-1.5 rounded-lg font-medium"
            >
              <RotateCcw size={15} /> Request Return
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Profile;
`;

Object.entries(files).forEach(([rel, content]) => {
  const full = path.join(base, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log('Wrote frontend:', rel);
});

console.log('Frontend full rental-application lifecycle ready!');