import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email.trim(), password);
      addToast('Authentication successful. Welcome to AH WareHouse!', 'success');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to sign in.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#121215] text-[#F4F4F6] relative overflow-hidden selection:bg-[#D2F822] selection:text-black">
      {/* Background subtle glowing accent */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#D2F822]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#38BDF8]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D2F822] text-[#121215] shadow-[0_0_25px_rgba(210,248,34,0.3)] mb-4">
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-[#F4F4F6] font-sans">
            Ware<span className="text-[#D2F822]">Hub</span>
          </h1>
          <p className="text-xs uppercase font-mono font-medium tracking-widest text-[#8E8E98] mt-1">
            AH Smart Warehouse Management System
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#1B1B20] p-7 shadow-2xl space-y-6">
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1.5">Email Credentials (`users` table)</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E98]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ah.tn"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-sm text-[#F4F4F6] placeholder-[#8E8E98] focus:outline-none focus:border-[#D2F822]/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#8E8E98] font-medium mb-1.5">Security Passcode</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E98]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="1234"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-sm text-[#F4F4F6] placeholder-[#8E8E98] focus:outline-none focus:border-[#D2F822]/60"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-extrabold text-sm tracking-wide transition-all shadow-[0_0_20px_rgba(210,248,34,0.25)] active:scale-95 mt-2"
            >
              {loading ? 'Signing in...' : 'Sign In to Terminal'}
            </button>
            {error && (
              <p className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2 text-center text-red-300">
                {error}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
