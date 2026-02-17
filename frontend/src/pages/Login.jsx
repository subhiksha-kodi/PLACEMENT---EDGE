import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, GraduationCap, Building2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);
      const res = await axios.post('http://localhost:8000/auth/login', formData);
      localStorage.setItem('token', res.data.access_token);

      const payload = JSON.parse(atob(res.data.access_token.split('.')[1]));
      if (payload.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8F9FC] font-sans px-4 py-4">
      {/* Header / Logo */}
      <div className="flex flex-col items-center mb-2 text-center animate-fade-in">
        <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center mb-2">
          <div className="w-6 h-6 bg-[#143E3B] rounded-lg flex items-center justify-center p-1.5">
            <svg viewBox="0 0 24 24" fill="currentColor" className="text-white w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 3L4 9V21H20V9L12 3ZM15 18H9V12H15V18Z" />
            </svg>
          </div>
        </div>
        <h1 className="text-[18px] font-black text-[#1E293B] tracking-tight">Placement Portal</h1>
        <p className="text-[#94A3B8] text-[11px] mt-0.5 font-medium">Access your career opportunities</p>
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white w-full max-w-[380px] rounded-[20px] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.04)] border border-slate-100 p-5 z-10"
      >
        <div className="text-center mb-4">
          <h2 className="text-[16px] font-bold text-[#1E293B]">Welcome Back</h2>
          <p className="text-[#94A3B8] text-[11px] mt-0.5 font-medium">Please enter your credentials to sign in</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Email */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[#475569] block ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] h-4 w-4" />
              <input
                type="email"
                placeholder="e.g. student@college.edu"
                className="w-full bg-[#F3F6F9] border-none rounded-lg py-2 pl-10 pr-4 text-[#1E293B] text-[12px] font-medium placeholder:text-[#CBD5E1] focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <label className="text-[11px] font-bold text-[#475569]">Password</label>
              <button type="button" className="text-[11px] font-bold text-[#1D7DFC] hover:underline">Forgot password?</button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] h-4 w-4" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="w-full bg-[#F3F6F9] border-none rounded-lg py-2 pl-10 pr-10 text-[#1E293B] text-[12px] font-medium placeholder:text-[#CBD5E1] focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-2 px-1">
            <input type="checkbox" id="remember" className="w-3 h-3 rounded border-slate-300 text-blue-600 focus:ring-blue-500/10 cursor-pointer" />
            <label htmlFor="remember" className="text-[12px] text-[#64748B] font-medium cursor-pointer">Remember me</label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#1D7DFC] hover:bg-[#196FDF] active:scale-[0.99] text-white rounded-lg py-2 font-bold text-[13px] flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20"
          >
            {isLoading ? 'Signing in...' : 'Sign In to Dashboard'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {error && <p className="text-center mt-2 text-red-500 text-[11px] font-bold">{error}</p>}

        {/* Portal Roles */}
        <div className="mt-4 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-2 text-[9px] font-bold text-[#94A3B8] tracking-[0.1em] uppercase">Portal Roles</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <div className="border border-slate-100 rounded-lg p-3 flex flex-col items-center gap-1 hover:bg-slate-50 transition-colors cursor-default group">
              <GraduationCap className="h-4 w-4 text-[#1D7DFC]" />
              <span className="text-[9px] font-bold text-[#64748B] tracking-wider uppercase">Student</span>
            </div>
            <div className="border border-slate-100 rounded-lg p-3 flex flex-col items-center gap-1 hover:bg-slate-50 transition-colors cursor-default group">
              <Building2 className="h-4 w-4 text-[#1D7DFC]" />
              <span className="text-[9px] font-bold text-[#64748B] tracking-wider uppercase">Recruiter</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Footer */}
      <div className="mt-3 flex flex-col items-center gap-2 text-center">
        <p className="text-[#64748B] text-[12px] font-bold">
          New to the portal? <Link to="/register" className="text-[#1D7DFC] hover:underline">Request access</Link>
        </p>
        <div className="flex items-center justify-center gap-4 text-[11px] font-bold text-[#94A3B8]">
          <a href="#" className="hover:text-[#64748B] transition-colors">Privacy</a>
          <a href="#" className="hover:text-[#64748B] transition-colors">Terms</a>
          <a href="#" className="hover:text-[#64748B] transition-colors">Help</a>
        </div>
      </div>

      <p className="mt-3 text-[10px] font-bold text-[#CBD5E1] tracking-wide text-center">
        © 2024 University Placement Management System
      </p>
    </div>
  );
};

export default Login;
