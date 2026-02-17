import { LayoutDashboard, Briefcase, Bell, User as UserIcon, LogOut, Search, MapPin, DollarSign, Calendar, Clock } from 'lucide-react';
import ApplicationModal from '../../components/ApplicationModal';

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8000/applications/my', { // Need this endpoint
        headers: { Authorization: `Bearer ${token}` }
      });
      setApplications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await axios.get('http://localhost:8000/jobs/');
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8000/notifications/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchNotifications();
    if (activeTab === 'applications') fetchApplications();
  }, [activeTab]);

  const [applications, setApplications] = useState([]);

  const handleApplyClick = (job) => {
    setSelectedJob(job);
    setIsApplyModalOpen(true);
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
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">Student Portal</p>
        </div>

        <nav className="flex-1 mt-4">
          <SidebarItem id="jobs" icon={Briefcase} label="Job Listings" />
          <SidebarItem id="applications" icon={LayoutDashboard} label="My Applications" />
          <SidebarItem id="notifications" icon={Bell} label="Notifications" count={notifications.filter(n => !n.is_read).length} />
          <SidebarItem id="profile" icon={UserIcon} label="Profile" />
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
            <h2 className="text-3xl font-bold">Find your dream job</h2>
            <p className="text-slate-400 mt-1">Discover opportunities from top companies worldwide.</p>
          </div>
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 h-5 w-5" />
            <input
              type="text"
              placeholder="Search companies or roles..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
          </div>
        </header>

        {activeTab === 'jobs' && (
          <div className="grid grid-cols-2 gap-6 animate-fade-in">
            {jobs.map((job) => (
              <div key={job.id} className="glass-card p-8 border-slate-800 hover:border-primary-500/30 transition-all group">
                <div className="flex justify-between items-start mb-6">
                  <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-2xl font-bold text-primary-400">{job.role[0]}</span>
                  </div>
                  <button
                    onClick={() => handleApplyClick(job)}
                    className="text-primary-400 text-sm font-bold border border-primary-500/30 px-4 py-2 rounded-lg hover:bg-primary-500/10 transition-colors"
                  >
                    Apply Now
                  </button>
                </div>

                <h3 className="text-2xl font-bold mb-2 group-hover:text-primary-400 transition-colors">{job.role}</h3>
                <p className="text-slate-400 mb-6 line-clamp-2">{job.description}</p>

                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-800">
                  <div className="flex items-center gap-2 text-slate-400">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-sm font-medium">{job.ctc}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm font-medium">Apply by: Feb 28</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-2xl font-bold">My Submissions</h3>
            <div className="grid grid-cols-1 gap-4">
              {applications.map(app => (
                <div key={app.id} className="glass-card p-6 border-slate-800 flex items-center justify-between">
                  <div className="flex gap-4 items-center">
                    <div className="h-12 w-12 rounded-xl bg-slate-800 flex items-center justify-center">
                      <Building className="h-6 w-6 text-primary-400" />
                    </div>
                    <div>
                      <p className="font-bold text-lg">{app.job.company_name}</p>
                      <p className="text-sm text-slate-400">{app.job.role} • {app.job.ctc}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase ${app.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        app.status === 'approved' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                          'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                      {app.status}
                    </span>
                    {app.status === 'rejected' && app.rejection_reason && (
                      <div className="flex items-center gap-1.5 text-xs text-red-400 max-w-xs text-right">
                        <span className="font-medium">Reason: {app.rejection_reason}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {applications.length === 0 && (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <FileText className="h-16 w-16 mb-4 opacity-10" />
                  <p>You haven't applied for any jobs yet.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4 animate-fade-in">
            {notifications.length > 0 ? notifications.map((n) => (
              <div key={n.id} className={`p-6 rounded-2xl border ${n.is_read ? 'bg-slate-900/50 border-slate-800' : 'bg-primary-600/10 border-primary-500/30 shadow-lg shadow-primary-500/5'}`}>
                <div className="flex gap-4">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 ${n.is_read ? 'bg-slate-800' : 'bg-primary-500/20'}`}>
                    <Bell className={`h-5 w-5 ${n.is_read ? 'text-slate-400' : 'text-primary-400'}`} />
                  </div>
                  <div>
                    <p className={`${n.is_read ? 'text-slate-400' : 'text-slate-100 font-medium'}`}>{n.message}</p>
                    <p className="text-xs text-slate-500 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <Bell className="h-16 w-16 mb-4 opacity-10" />
                <p>No notifications yet</p>
              </div>
            )}
          </div>
        )}

        {activeTab !== 'jobs' && activeTab !== 'notifications' && (
          <div className="flex flex-col items-center justify-center h-96 text-slate-500">
            <Clock className="h-16 w-16 mb-4 opacity-20" />
            <p className="text-xl">Coming Soon...</p>
          </div>
        )}
      </div>

      {selectedJob && (
        <ApplicationModal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          job={selectedJob}
          onSuccess={fetchJobs}
        />
      )}
    </div>
  );
};

export default StudentDashboard;
