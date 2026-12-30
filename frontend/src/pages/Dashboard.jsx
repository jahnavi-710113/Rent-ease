import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  const fetchOrders = () => {
    if (!user) return;
    axios
      .get('http://localhost:5000/api/orders/myorders', {
        headers: { Authorization: 'Bearer ' + user.token },
      })
      .then((res) => setOrders(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const raiseMaintenance = async (orderId) => {
    const issue = prompt('Describe the issue:');
    if (!issue) return;
    await axios.post(
      'http://localhost:5000/api/orders/' + orderId + '/maintenance',
      { issue },
      { headers: { Authorization: 'Bearer ' + user.token } }
    );
    alert('Maintenance request raised');
    fetchOrders();
  };

  if (!user) {
    return <p className="p-10 text-center">Please login to view your rentals.</p>;
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">My Active Rentals</h1>
      {orders.length === 0 && <p>No rentals yet.</p>}
      {orders.map((order) => (
        <div key={order._id} className="bg-white shadow rounded-lg p-4 mb-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold">Order #{order._id.slice(-6)}</p>
              <p className="text-sm text-gray-500">Status: {order.status}</p>
              <p className="text-sm">
                Monthly: ₹{order.totalMonthlyRent} | Deposit: ₹
                {order.totalSecurityDeposit}
              </p>
              <p className="text-sm">
                Delivery: {new Date(order.deliveryDate).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={() => raiseMaintenance(order._id)}
              className="text-sm bg-yellow-500 text-white px-3 py-1 rounded-lg"
            >
              Request Maintenance
            </button>
          </div>
          <div className="mt-3">
            {order.items.map((it) => (
              <p key={it._id} className="text-sm text-gray-600">
                • {it.product?.name} ({it.tenureMonths} months)
              </p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;
