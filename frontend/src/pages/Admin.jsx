// @ts-nocheck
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

const API = import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000');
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
      setFeedback({ text: 'Product added successfully! âœ…', type: 'success' });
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
      const r = prompt('Set monthly rent for this approved item (â‚¹):', '699');
      if (r) monthlyRent = Number(r);
      const d = prompt('Set refundable security deposit (â‚¹):', '1000');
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
        <StatCard label="MRR (â‚¹)" value={stats.mrr} />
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
                        {a.email} â€¢ {a.phone}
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
                    <p><strong>ID Proof:</strong> {a.idProofType} â€” {a.idProofNumber}</p>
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
                      <strong>Admin Note:</strong> {a.adminNote || 'â€”'}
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
                  <label className="text-sm font-medium">Security Deposit (â‚¹) *</label>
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
                <label className="text-sm font-medium block mb-2">Monthly Rent (â‚¹) *</label>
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
                    {p.category} â€¢ Stock: {p.stock}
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
                  <td className="p-3 font-semibold">â‚¹{o.totalMonthlyRent}</td>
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
    <p className="text-2xl font-extrabold text-slate-900 mt-1">{value ?? 'â€”'}</p>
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

