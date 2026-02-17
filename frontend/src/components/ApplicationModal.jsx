import React, { useState } from 'react';
import axios from 'axios';
import { X, Upload, CheckCircle, FileText, Loader2 } from 'lucide-react';

const ApplicationModal = ({ isOpen, onClose, job, onSuccess }) => {
  const [hasProofs, setHasProofs] = useState(false);
  const [files, setFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: Info, 2: Proofs, 3: Success

  if (!isOpen) return null;

  const handleApply = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('job_id', job.id);
    formData.append('has_proofs', hasProofs);
    if (files.length > 0) {
      files.forEach(file => formData.append('proofs', file));
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8000/applications/submit', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStep(3);
      onSuccess();
    } catch (err) {
      alert(err.response?.data?.detail || 'Application submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-lg bg-slate-900 overflow-hidden relative border-slate-800 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="p-8">
          {step === 1 && (
            <div className="animate-fade-in">
              <div className="mb-6">
                <span className="text-primary-400 text-xs font-bold uppercase tracking-widest">{job.company_name}</span>
                <h3 className="text-2xl font-bold mt-1">Apply for {job.role}</h3>
                <p className="text-slate-400 mt-2 text-sm">Please confirm your application details.</p>
              </div>

              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700/50 mb-8 space-y-4">
                <div className="flex justify-between">
                  <span className="text-slate-400">Package:</span>
                  <span className="font-bold text-green-400">{job.ctc}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Eligibility:</span>
                  <span className="text-slate-200">{job.eligibility}</span>
                </div>
              </div>

              <div className="space-y-4">
                <p className="font-medium">Application Type:</p>
                <div className="grid grid-cols-1 gap-3">
                  <button
                    onClick={() => setHasProofs(false)}
                    className={`p-4 rounded-xl border flex items-center justify-between transition-all ${!hasProofs ? 'bg-primary-600/20 border-primary-500' : 'bg-slate-800 border-slate-700'}`}
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-primary-400" />
                      <div className="text-left">
                        <p className="font-bold">Submit without Proofs</p>
                        <p className="text-xs text-slate-500">Fast submission, proofs can be added later if required.</p>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => setHasProofs(true)}
                    className={`p-4 rounded-xl border flex items-center justify-between transition-all ${hasProofs ? 'bg-primary-600/20 border-primary-500' : 'bg-slate-800 border-slate-700'}`}
                  >
                    <div className="flex items-center gap-3">
                      <Upload className="h-5 w-5 text-accent-400" />
                      <div className="text-left">
                        <p className="font-bold">Submit with Proofs</p>
                        <p className="text-xs text-slate-500">Attach certificates/transcripts (PDF/Image).</p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <button
                onClick={hasProofs ? () => setStep(2) : handleApply}
                disabled={isSubmitting}
                className="btn-primary w-full py-4 mt-8 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : (hasProofs ? 'Continue to Upload' : 'Submit Application')}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h3 className="text-2xl font-bold mb-2">Upload Proofs</h3>
              <p className="text-slate-400 mb-8">Attach relevant documents to support your application.</p>

              <div className="relative border-2 border-dashed border-slate-800 rounded-2xl p-10 text-center hover:border-primary-500/50 hover:bg-slate-800/20 transition-all cursor-pointer">
                <input
                  type="file"
                  multiple
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => setFiles(Array.from(e.target.files))}
                />
                <div className="flex flex-col items-center">
                  <Upload className="h-10 w-10 text-slate-500 mb-4" />
                  <p className="font-bold">Select Proofs</p>
                  <p className="text-xs text-slate-500 mt-1">Certificates, ID cards, Marksheets</p>
                </div>
              </div>

              {files.length > 0 && (
                <div className="mt-6 space-y-2">
                  {files.map((f, i) => (
                    <div key={i} className="bg-slate-800 p-3 rounded-lg flex items-center justify-between text-sm">
                      <span className="truncate">{f.name}</span>
                      <button onClick={() => setFiles(files.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-300">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-4 mt-8">
                <button onClick={() => setStep(1)} className="flex-1 py-4 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">Back</button>
                <button
                  onClick={handleApply}
                  disabled={isSubmitting || files.length === 0}
                  className="flex-[2] btn-primary flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Finish & Submit'}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-8 animate-fade-in">
              <div className="h-20 w-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Applied Successfully!</h3>
              <p className="text-slate-400 mb-8">Your application has been received. Track its status in your dashboard.</p>
              <button onClick={onClose} className="btn-primary">Back to Dashboard</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationModal;
