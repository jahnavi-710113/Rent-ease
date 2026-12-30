// @ts-nocheck
/* eslint-disable */
import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/register', form);
      login(data);
      navigate(redirect || '/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 pro-card rounded-2xl">
      <h1 className="text-2xl font-extrabold mb-1 text-center text-slate-900">Create Account</h1>
      <p className="text-xs text-center text-slate-500 mb-6">
        Sign up to rent furniture & appliances with free maintenance
      </p>
      <form onSubmit={submit} className="space-y-4">
        <input
          placeholder="Full Name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded-xl p-2.5"
        />
        <input
          type="email"
          placeholder="Email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border rounded-xl p-2.5"
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border rounded-xl p-2.5"
        />
        <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl font-bold">
          Sign Up
        </button>
      </form>
      <p className="text-sm text-center mt-4">
        Already have an account?{' '}
        <Link
          to={redirect ? '/login?redirect=' + encodeURIComponent(redirect) : '/login'}
          className="text-blue-600 underline font-semibold"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
};

export default Register;
