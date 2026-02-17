import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Mail, User, GraduationCap, Building2, ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'student',
    department: '',
    roll_number: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await axios.post('http://localhost:8000/auth/register', formData);
      setIsSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please check your details.');
    } finally {
      setIsLoading(false);
    }
  };

  const RoleOption = ({ type, icon: Icon, label }) => (
    <button
      type="button"
      onClick={() => setFormData({ ...formData, role: type })}
      className={`p-6 rounded-2xl border-2 text-center transition-all relative flex flex-col items-center gap-3 ${formData.role === type
          ? 'bg-blue-50/50 border-blue-500 shadow-lg shadow-blue-500/10'
          : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
        }`}
    >
      <Icon className={`h-8 w-8 transition-transform ${formData.role === type ? 'text-blue-500' : 'text-slate-300'}`} />
      <h4 className={`font-bold text-[12px] tracking-[0.1em] uppercase ${formData.role === type ? 'text-blue-900' : 'text-[#64748B]'}`}>{label}</h4>

      {formData.role === type && (
        <div className="absolute top-3 right-3 h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center">
          <CheckCircle2 className="h-3 w-3 text-white" />
        </div>
      )}
    </button>
  );

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8F9FC] font-sans px-4 py-10">
      {/* Header */}
      <div className="flex flex-col items-center mb-8 text-center animate-fade-in">
        <div className="w-14 h-14 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-4">
          <div className="w-10 h-10 bg-[#143E3B] rounded-xl flex items-center justify-center p-2.5">
            <svg viewBox="0 0 24 24" fill="currentColor" className="text-white w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 3L4 9V21H20V9L12 3ZM15 18H9V12H15V18Z" />
            </svg>
          </div>
        </div>
        <h1 className="text-[28px] font-black text-[#1E293B] tracking-tight">Placement Portal</h1>
        <p className="text-[#94A3B8] text-[15px] mt-1 font-medium">Join the professional recruitment network</p>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-[480px] rounded-[32px] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.04)] border border-slate-100 p-10 z-10 relative overflow-hidden"
      >
        <AnimatePresence>
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center p-10"
            >
              <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
              <h2 className="text-2xl font-bold text-[#1E293B]">Success!</h2>
              <p className="text-[#94A3B8] mt-2">Welcome aboard. Redirecting...</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-between items-center mb-8">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : navigate('/login')}
            className="p-2.5 hover:bg-slate-50 rounded-full text-slate-400 border border-slate-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            <div className={`h-1 w-8 rounded-full transition-all ${step === 1 ? 'bg-blue-500' : 'bg-slate-100'}`} />
            <div className={`h-1 w-8 rounded-full transition-all ${step === 2 ? 'bg-blue-500' : 'bg-slate-100'}`} />
          </div>
        </div>

        {step === 1 ? (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="text-center">
              <h2 className="text-[22px] font-bold text-[#1E293B]">Identify Your Role</h2>
              <p className="text-[#94A3B8] text-[14px] mt-1 font-medium">Select your account type</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <RoleOption
                type="student"
                icon={GraduationCap}
                label="Student"
              />
              <RoleOption
                type="admin"
                icon={Building2}
                label="Recruiter"
              />
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-[#1D7DFC] hover:bg-[#196FDF] active:scale-[0.99] text-white rounded-xl py-4 font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 mt-4"
            >
              Next Step
              <ArrowRight className="h-5 w-5" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="text-center">
              <h2 className="text-[22px] font-bold text-[#1E293B]">Account Details</h2>
              <p className="text-[#94A3B8] text-[14px] mt-1 font-medium">Complete your professional profile</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[13px] font-bold text-[#475569] block ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Subiksha S"
                    className="w-full bg-[#F3F6F9] border-none rounded-xl py-3 pl-12 pr-4 text-[#1E293B] font-medium outline-none transition-all placeholder:text-[#CBD5E1]"
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[13px] font-bold text-[#475569] block ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] h-5 w-5" />
                  <input
                    type="email"
                    placeholder="email@college.edu"
                    className="w-full bg-[#F3F6F9] border-none rounded-xl py-3 pl-12 pr-4 text-[#1E293B] font-medium outline-none transition-all placeholder:text-[#CBD5E1]"
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[13px] font-bold text-[#475569] block ml-1">Set Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] h-5 w-5" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full bg-[#F3F6F9] border-none rounded-xl py-3 pl-12 pr-4 text-[#1E293B] font-medium outline-none transition-all placeholder:text-[#CBD5E1]"
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                </div>
              </div>

              {formData.role === 'student' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-bold text-[#475569] block ml-1">Roll No</label>
                    <input
                      type="text"
                      placeholder="20XX01"
                      className="w-full bg-[#F3F6F9] border-none rounded-xl py-3 px-4 text-[#1E293B] font-medium outline-none transition-all"
                      onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-bold text-[#475569] block ml-1">Dept</label>
                    <input
                      type="text"
                      placeholder="e.g. CSE"
                      className="w-full bg-[#F3F6F9] border-none rounded-xl py-3 px-4 text-[#1E293B] font-medium outline-none transition-all"
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      required
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#1D7DFC] hover:bg-[#196FDF] active:scale-[0.99] text-white rounded-xl py-4 font-bold flex items-center justify-center gap-2 transition-all mt-4 disabled:bg-slate-300 shadow-lg shadow-blue-500/20"
              >
                {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Create Account'}
              </button>
            </form>
            {error && <p className="text-center text-red-500 text-[13px] font-bold">{error}</p>}
          </motion.div>
        )}
      </motion.div>

      <p className="mt-8 text-[#64748B] text-[15px] font-bold">
        Already have an account? <Link to="/login" className="text-[#1D7DFC] hover:underline">Sign in</Link>
      </p>
    </div>
  );
};

export default Register;
