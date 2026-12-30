// @ts-nocheck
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

const API = import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000');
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
      setMessage({ text: 'Profile updated successfully âœ…', type: 'success' });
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
                Order #{m.orderId.slice(-6)} â€¢ {m.productNames}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Status: {m.status} â€¢ Raised {new Date(m.createdAt).toLocaleString()}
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
            Monthly: <strong className="text-blue-600">â‚¹{order.totalMonthlyRent}</strong>
          </p>
          <p className="text-xs text-slate-500">
            Deposit: â‚¹{order.totalSecurityDeposit} (refundable)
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
                    ({it.tenureMonths} months Ã— {it.quantity})
                  </span>
                </span>
              </div>
              <span>â‚¹{it.monthlyRent}/mo</span>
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
              <strong>Return:</strong> {returnStatus} â€¢ Requested{' '}
              {r.requestedAt ? new Date(r.requestedAt).toLocaleDateString() : ''} â€¢ Refund: â‚¹
              {r.refundAmount ?? order.totalSecurityDeposit}
              {r.note ? ' â€¢ Note: ' + r.note : ''}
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

