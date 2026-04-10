import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/register', { name, email, password });
      navigate('/login');
    } catch (err) {
      setError('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-8 bg-white shadow-lg rounded-xl overflow-hidden border border-slate-100">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Create Account</h2>
        <p className="text-slate-500 mt-2">Start summarizing YouTube videos</p>
      </div>
      {error && <div className="bg-red-50 text-red-500 p-3 rounded mb-4 text-center">{error}</div>}
      <form onSubmit={handleRegister} className="flex flex-col gap-4">
        <input className="border border-slate-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 transition" type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
        <input className="border border-slate-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 transition" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="border border-slate-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 transition" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button disabled={loading} className="bg-primary-600 text-white p-3 rounded-lg font-medium hover:bg-primary-700 transition" type="submit">
          {loading ? 'Processing...' : 'Register'}
        </button>
      </form>
      <p className="mt-6 text-center text-slate-600">Already have an account? <Link to="/login" className="text-primary-600 hover:text-primary-800 font-semibold">Login</Link></p>
    </div>
  );
}
