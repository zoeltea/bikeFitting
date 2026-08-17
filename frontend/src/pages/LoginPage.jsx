import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, CheckCircle, Loader2, Mail } from 'lucide-react';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useApp();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      if (onLogin) onLogin();
    } catch (err) {
      setError('Email atau password salah');
    }
    setLoading(false);
  };

  const goToRegister = () => {
    window.location.hash = 'register';
  };

  const goToLogin = () => {
    window.location.hash = 'login';
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="test@test.com"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="password123"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition">
          {loading ? 'Mengirimkan...' : 'Login'}
        </button>
      </form>
      <p className="text-xs text-gray-500">
        Belum punya akun? <span onClick={goToRegister} className="text-blue-600 hover underline kursor-pointer">Daftar</span>
      </p>
      <p className="text-xs text-gray-500">
        Sudah punya akun? <span onClick={goToLogin} className="text-blue-600 hover underline kursor-pointer">Login</span>
      </p>
    </div>
  );
}

