import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Building, User, Target, Package, Search } from 'lucide-react';

const PlacedStudents = () => {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [placedStudents, setPlacedStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await axios.get('http://localhost:8000/companies/'); // Need this endpoint
      setCompanies(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (selectedCompany) {
      fetchPlacedStudents();
    }
  }, [selectedCompany]);

  const fetchPlacedStudents = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`http://localhost:8000/offers/placed?company_id=${selectedCompany}`);
      setPlacedStudents(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold">Placed Students</h3>
          <p className="text-slate-400">View successfully placed students by company.</p>
        </div>

        <div className="relative w-64">
          <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 h-5 w-5" />
          <select
            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-primary-500 outline-none appearance-none"
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
          >
            <option value="">Select Company</option>
            {companies.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64 text-slate-500">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-500"></div>
        </div>
      ) : placedStudents.length > 0 ? (
        <div className="grid grid-cols-3 gap-6">
          {placedStudents.map((o) => (
            <div key={o.id} className="glass-card p-6 border-slate-800 hover:border-primary-500/30 transition-all flex flex-col items-center text-center">
              <div className="h-20 w-20 rounded-full bg-slate-800 border-2 border-primary-500/20 flex items-center justify-center mb-4">
                <User className="h-10 w-10 text-primary-400" />
              </div>
              <h4 className="text-xl font-bold">{o.student.full_name}</h4>
              <p className="text-sm text-slate-400 mb-4">{o.student.department} • {o.student.roll_number}</p>

              <div className="w-full space-y-2 pt-4 border-t border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><Target className="h-3 w-3" /> Role</span>
                  <span className="font-medium">{o.role}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><Package className="h-3 w-3" /> Package</span>
                  <span className="font-bold text-green-400">{o.package}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 text-slate-500 glass-card">
          <Search className="h-12 w-12 mb-4 opacity-10" />
          <p>No placement data found for this selection.</p>
        </div>
      )}
    </div>
  );
};

export default PlacedStudents;
