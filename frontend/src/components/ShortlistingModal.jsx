import React, { useState } from 'react';
import axios from 'axios';
import { X, Upload, FileText, CheckCircle, Loader2 } from 'lucide-react';

const ShortlistingModal = ({ isOpen, onClose, job, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [roundNumber, setRoundNumber] = useState(1);
  const [roundName, setRoundName] = useState('Round 1');
  const [isUploading, setIsUploading] = useState(false);
  const [step, setStep] = useState(1);

  if (!isOpen || !job) return null;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('job_id', job.id);
    formData.append('round_number', roundNumber);
    formData.append('round_name', roundName);

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8000/rounds/upload', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStep(2);
      onSuccess();
    } catch (err) {
      alert('Shortlist upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-lg bg-slate-900 overflow-hidden relative border-slate-800 shadow-2xl p-10">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-500 hover:text-white">
          <X className="h-6 w-6" />
        </button>

        {step === 1 ? (
          <div>
            <h3 className="text-2xl font-bold mb-2">Upload Shortlist</h3>
            <p className="text-slate-400 mb-8">Upload student roll numbers list (PDF/DOCX) for {job.role}.</p>

            <form onSubmit={handleUpload} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-500 mb-2">Round Number</label>
                  <input
                    type="number"
                    className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 px-4 text-white"
                    value={roundNumber}
                    onChange={(e) => setRoundNumber(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-500 mb-2">Round Name</label>
                  <input
                    type="text"
                    className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 px-4 text-white"
                    placeholder="e.g. Technical Round"
                    value={roundName}
                    onChange={(e) => setRoundName(e.target.value)}
                  />
                </div>
              </div>

              <div className="relative border-2 border-dashed border-slate-800 rounded-2xl p-10 text-center hover:border-primary-500/50 hover:bg-slate-800/20 transition-all cursor-pointer">
                <input
                  type="file"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => setFile(e.target.files[0])}
                  accept=".pdf,.docx"
                />
                <div className="flex flex-col items-center">
                  {file ? <FileText className="h-10 w-10 text-primary-400 mb-2" /> : <Upload className="h-10 w-10 text-slate-500 mb-2" />}
                  <p className="font-bold">{file ? file.name : "Select document"}</p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isUploading || !file}
                className="btn-primary w-full py-4 flex items-center justify-center gap-2"
              >
                {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Extract & Notify Students'}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-8 animate-fade-in">
            <div className="h-20 w-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-10 w-10 text-green-400" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Shortlist Processed!</h3>
            <p className="text-slate-400 mb-8">Student identifiers extracted. Notifications sent successfully.</p>
            <button onClick={onClose} className="btn-primary">Back to Dashboard</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShortlistingModal;
