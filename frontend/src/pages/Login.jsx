// @ts-nocheck
/* eslint-disable */
import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });
      login(data);
      navigate(redirect || (data.role === 'admin' ? '/admin' : '/dashboard'));
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 pro-card rounded-2xl">
      <h1 className="text-2xl font-extrabold mb-1 text-center text-slate-900">Sign In</h1>
      <p className="text-xs text-center text-slate-500 mb-6">
        Access your wishlist, cart, rentals & KYC applications
      </p>
      <form onSubmit={submit} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded-xl p-2.5"
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border rounded-xl p-2.5"
        />
        <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl font-bold">
          Sign In
        </button>
      </form>
      <p className="text-sm text-center mt-4">
        No account?{' '}
        <Link
          to={redirect ? '/register?redirect=' + encodeURIComponent(redirect) : '/register'}
          className="text-blue-600 underline font-semibold"
        >
          Sign Up
        </Link>
      </p>
      <p className="text-xs text-center text-slate-400 mt-2">
        Admin: admin@rentease.com / admin123
      </p>
    </div>
  );
};

export default Login;
