import React, { useState } from 'react';
import axios from 'axios';
import { X, Upload, FileType, CheckCircle, Loader2 } from 'lucide-react';

const JDUploadModal = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [companyName, setCompanyName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [step, setStep] = useState(1); // 1: Upload, 2: Result

  if (!isOpen) return null;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !companyName) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('company_name', companyName);

    try {
      await axios.post('http://localhost:8000/jobs/upload', formData);
      setStep(2);
      onSuccess();
    } catch (err) {
      alert('Upload failed. Ensure backend is running.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-xl bg-slate-900 overflow-hidden relative border-slate-800 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="p-10">
          {step === 1 ? (
            <>
              <h3 className="text-2xl font-bold mb-2">Ingest Job Description</h3>
              <p className="text-slate-400 mb-8">Upload JD in PDF, DOCX or Image format for automated extraction.</p>

              <form onSubmit={handleUpload} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Company Name</label>
                  <input
                    type="text"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    placeholder="e.g. Google India"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                  />
                </div>

                <div className="group relative border-2 border-dashed border-slate-800 rounded-2xl p-10 text-center hover:border-primary-500/50 hover:bg-slate-800/20 transition-all cursor-pointer">
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) => setFile(e.target.files[0])}
                    accept=".pdf,.docx,.png,.jpg,.jpeg"
                    required
                  />
                  <div className="flex flex-col items-center">
                    <div className="h-16 w-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      {file ? <FileType className="h-8 w-8 text-primary-400" /> : <Upload className="h-8 w-8 text-slate-500" />}
                    </div>
                    {file ? (
                      <p className="text-primary-400 font-bold">{file.name}</p>
                    ) : (
                      <>
                        <p className="text-lg font-bold">Click or drag file to upload</p>
                        <p className="text-sm text-slate-500 mt-1">PDF, DOCX, PNG, JPG (Max 10MB)</p>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isUploading}
                  className="btn-primary w-full py-4 flex items-center justify-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Processing Extraction...
                    </>
                  ) : (
                    'Start Intelligent Extraction'
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-8 animate-fade-in">
              <div className="h-20 w-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Extraction Successful!</h3>
              <p className="text-slate-400 mb-8">Metadata has been extracted and company folder created in the system storage.</p>
              <button
                onClick={onClose}
                className="btn-primary"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JDUploadModal;
