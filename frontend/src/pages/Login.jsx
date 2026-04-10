import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.jwt);
      navigate('/');
      window.location.reload();
    } catch (err) {
      setError('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-8 bg-white shadow-lg rounded-xl overflow-hidden border border-slate-100">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Welcome Back</h2>
        <p className="text-slate-500 mt-2">Login to manage your notes</p>
      </div>
      {error && <div className="bg-red-50 text-red-500 p-3 rounded mb-4 text-center">{error}</div>}
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <input className="border border-slate-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 transition" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="border border-slate-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 transition" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button disabled={loading} className="bg-primary-600 text-white p-3 rounded-lg font-medium hover:bg-primary-700 transition" type="submit">
          {loading ? 'Processing...' : 'Login'}
        </button>
      </form>
      <p className="mt-6 text-center text-slate-600">Don't have an account? <Link to="/register" className="text-primary-600 hover:text-primary-800 font-semibold">Register</Link></p>
    </div>
  );
}
