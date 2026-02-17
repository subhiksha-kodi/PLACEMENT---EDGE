import React, { useState } from 'react';
import axios from 'axios';
import { X, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';

const ApplicationReviewModal = ({ isOpen, onClose, application, onSuccess }) => {
  const [status, setStatus] = useState('approved');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !application) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post(`http://localhost:8000/applications/${application.id}/review?status=${status}&reason=${reason}`);
      onSuccess();
      onClose();
    } catch (err) {
      alert('Review failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-lg bg-slate-900 overflow-hidden relative border-slate-800 shadow-2xl p-8">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-500 hover:text-white">
          <X className="h-6 w-6" />
        </button>

        <h3 className="text-2xl font-bold mb-6">Review Application</h3>

        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 mb-8">
          <p className="text-sm text-slate-400">Student</p>
          <p className="font-bold text-lg text-primary-400">{application.student.full_name}</p>
          <p className="text-xs text-slate-500">{application.student.department} • {application.student.roll_number}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setStatus('approved')}
              className={`py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${status === 'approved' ? 'bg-green-600/20 border-green-500 text-green-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}
            >
              <CheckCircle className="h-5 w-5" />
              Approve
            </button>
            <button
              type="button"
              onClick={() => setStatus('rejected')}
              className={`py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${status === 'rejected' ? 'bg-red-600/20 border-red-500 text-red-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}
            >
              <XCircle className="h-5 w-5" />
              Reject
            </button>
          </div>

          {status === 'rejected' && (
            <div className="animate-fade-in">
              <label className="block text-sm font-medium text-slate-400 mb-2">Rejection Reason (Mandatory)</label>
              <textarea
                className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-red-500 outline-none h-24"
                placeholder="e.g. CGPA criteria not met"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${status === 'approved' ? 'bg-green-600 hover:bg-green-500' : 'bg-red-600 hover:bg-red-500'
              }`}
          >
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Confirm Selection'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApplicationReviewModal;
