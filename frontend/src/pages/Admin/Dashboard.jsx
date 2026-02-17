import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LayoutDashboard, Users, PieChart, LogOut, Plus, Briefcase, CheckCircle, XCircle, Clock, Building, UserCheck, FileStack, ArrowUpRight } from 'lucide-react';
import JDUploadModal from '../../components/JDUploadModal';
import ApplicationReviewModal from '../../components/ApplicationReviewModal';
import ShortlistingModal from '../../components/ShortlistingModal';
import PlacedStudents from '../../components/PlacedStudents';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isShortlistModalOpen, setIsShortlistModalOpen] = useState(false);

  const [jobs, setJobs] = useState([]);
  const [pendingApps, setPendingApps] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    fetchJobs();
    fetchPendingApplications();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('http://localhost:8000/jobs/all');
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPendingApplications = async () => {
    try {
      const res = await axios.get('http://localhost:8000/applications/pending');
      setPendingApps(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReviewClick = (app) => {
    setSelectedApp(app);
    setIsReviewModalOpen(true);
  };

  const handleShortlistClick = (job) => {
    setSelectedJob(job);
    setIsShortlistModalOpen(true);
  };

  const SidebarItem = ({ id, icon: Icon, label, count }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center justify-between px-6 py-4 transition-all ${activeTab === id ? 'bg-primary-600/20 text-primary-400 border-r-4 border-primary-500' : 'text-slate-400 hover:bg-slate-800'
        }`}
    >
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5" />
        <span className="font-medium">{label}</span>
      </div>
      {count > 0 && (
        <span className="bg-primary-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{count}</span>
      )}
    </button>
  );

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 w-screen">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-8">
          <h1 className="text-2xl font-bold gradient-text">PlacementEdge</h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">Admin Panel</p>
        </div>

        <nav className="flex-1 mt-4">
          <SidebarItem id="overview" icon={LayoutDashboard} label="Dashboard" />
          <SidebarItem id="applications" icon={UserCheck} label="Applications" count={pendingApps.length} />
          <SidebarItem id="jobs" icon={Briefcase} label="Hiring Events" />
          <SidebarItem id="students" icon={Users} label="Placed Students" />
          <SidebarItem id="analytics" icon={PieChart} label="Analytics" />
        </nav>

        <button className="flex items-center gap-3 px-6 py-8 text-slate-400 hover:text-red-400 transition-colors">
          <LogOut className="h-5 w-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-10">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-bold">Administrative Dashboard</h2>
            <p className="text-slate-400 mt-1">Manage drives, applications, and placement results.</p>
          </div>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Post New Job
          </button>
        </header>

        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            {/* Stats */}
            <div className="grid grid-cols-4 gap-6">
              {[
                { label: 'Ongoing Drives', value: jobs.length.toString(), icon: Clock, color: 'text-primary-400' },
                { label: 'Placed Students', value: '156', icon: CheckCircle, color: 'text-green-400' },
                { label: 'Pending Applications', value: pendingApps.length.toString(), icon: Users, color: 'text-accent-400' },
                { label: 'Reports Ready', value: '08', icon: FileStack, color: 'text-amber-400' },
              ].map((stat, i) => (
                <div key={i} className="glass-card p-6 border-slate-800">
                  <div className="flex justify-between items-start mb-4">
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <p className="text-sm text-slate-400 font-medium">{stat.label}</p>
                  <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-8">
              {/* Quick Applications View */}
              <div className="glass-card p-6 border-slate-800">
                <h3 className="font-bold text-lg mb-6">Recent Applications</h3>
                <div className="space-y-4">
                  {pendingApps.slice(0, 5).map(app => (
                    <div key={app.id} className="flex justify-between items-center p-4 bg-slate-800/40 rounded-xl border border-slate-700/50">
                      <div>
                        <p className="font-bold">{app.student.full_name}</p>
                        <p className="text-xs text-slate-500">{app.student.roll_number}</p>
                      </div>
                      <button onClick={() => handleReviewClick(app)} className="text-primary-400 hover:scale-110 transition-transform">
                        <ArrowUpRight className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                  {pendingApps.length === 0 && <p className="text-slate-500 text-sm text-center py-8">No pending applications</p>}
                </div>
              </div>

              {/* Upcoming Rounds */}
              <div className="glass-card p-6 border-slate-800">
                <h3 className="font-bold text-lg mb-6">Job Actions</h3>
                <div className="space-y-4">
                  {jobs.slice(0, 5).map(job => (
                    <div key={job.id} className="flex justify-between items-center p-4 bg-slate-800/40 rounded-xl border border-slate-700/50">
                      <div>
                        <p className="font-bold">{job.role}</p>
                        <p className="text-xs text-slate-500">{job.status}</p>
                      </div>
                      <button onClick={() => handleShortlistClick(job)} className="text-xs font-bold text-accent-400 hover:underline">
                        Update Round
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-2xl font-bold">Application Queue</h3>
            <div className="grid grid-cols-1 gap-4">
              {pendingApps.map(app => (
                <div key={app.id} className="glass-card p-6 border-slate-800 flex items-center justify-between">
                  <div className="flex gap-4 items-center">
                    <div className="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center">
                      <Users className="h-6 w-6 text-primary-400" />
                    </div>
                    <div>
                      <p className="font-bold text-lg">{app.student.full_name}</p>
                      <p className="text-sm text-slate-400">{app.student.department} • {app.student.roll_number}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Applied for</p>
                    <p className="font-medium text-slate-200">{app.job.role}</p>
                  </div>
                  <button onClick={() => handleReviewClick(app)} className="btn-primary py-2 px-6">Review</button>
                </div>
              ))}
              {pendingApps.length === 0 && <div className="text-center py-20 text-slate-500">No applications to show.</div>}
            </div>
          </div>
        )}

        {activeTab === 'students' && <PlacedStudents />}

        {/* Tab Placeholders */}
        {['jobs', 'analytics'].includes(activeTab) && (
          <div className="flex flex-col items-center justify-center h-96 text-slate-500">
            <Clock className="h-16 w-16 mb-4 opacity-20" />
            <p className="text-xl">Coming Soon...</p>
          </div>
        )}
      </div>

      <JDUploadModal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} onSuccess={fetchJobs} />
      <ApplicationReviewModal isOpen={isReviewModalOpen} onClose={() => setIsReviewModalOpen(false)} application={selectedApp} onSuccess={() => { fetchPendingApplications(); fetchJobs(); }} />
      <ShortlistingModal isOpen={isShortlistModalOpen} onClose={() => setIsShortlistModalOpen(false)} job={selectedJob} onSuccess={fetchJobs} />
    </div>
  );
};

export default AdminDashboard;
