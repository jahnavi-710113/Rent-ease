// @ts-nocheck
/* eslint-disable */
import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FileText, Upload, CheckCircle2, AlertCircle, Image as ImageIcon, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000');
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

