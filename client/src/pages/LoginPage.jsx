import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', formData);
      const { access_token, user } = response.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate(user.role === 'ADMIN' ? '/admin/books' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  // ⚠️ TEMPORARY DEMO LOGIN - remove this when your backend is ready!
  const handleDemoLogin = (role) => {
    localStorage.setItem('token', 'demo-jwt-token');
    localStorage.setItem('user', JSON.stringify({ id: '1', name: role === 'ADMIN' ? 'Admin User' : 'Demo User', email: 'demo@lib.com', role }));
    navigate(role === 'ADMIN' ? '/admin/books' : '/');
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">Welcome Back</h2>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input type="password" name="password" value={formData.password} onChange={handleChange} required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>
        <button type="submit" disabled={isLoading}
          className="w-full py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition">
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      {/* ⚠️ TEMPORARY DEMO BUTTONS */}
      <div className="mt-6 pt-6 border-t border-gray-100">
        <p className="text-xs text-center text-gray-400 mb-3">Backend not ready? Use demo login:</p>
        <div className="flex gap-2">
          <button onClick={() => handleDemoLogin('USER')} className="flex-1 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition">Demo User</button>
          <button onClick={() => handleDemoLogin('ADMIN')} className="flex-1 py-2 text-sm font-medium bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition">Demo Admin</button>
        </div>
      </div>

      <p className="text-center text-sm text-gray-500 mt-6">
        Don't have an account? <Link to="/register" className="text-indigo-600 font-medium hover:underline">Register</Link>
      </p>
    </div>
  );
};

export default LoginPage;