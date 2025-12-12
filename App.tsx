import React, { useState, useEffect } from 'react';
import { UserProfile, Job, Application, PageView, ApplicationStatus } from './types';
import Profile from './components/Profile';
import JobSearch from './components/JobSearch';
import Tracker from './components/Tracker';
import AutoApply from './components/AutoApply';
import { LayoutDashboard, User, Briefcase, FileSpreadsheet, Bot, LogOut } from 'lucide-react';

const initialProfile: UserProfile = {
  name: '',
  currentRole: '',
  targetRoles: '',
  experienceYears: 0,
  skills: [],
  targetPackage: '',
  resumeText: '',
  performanceNotes: ''
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PageView>('profile');
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [applications, setApplications] = useState<Application[]>([]);

  // Simulate loading from local storage
  useEffect(() => {
    const saved = localStorage.getItem('careerFlow_profile');
    if (saved) setProfile(JSON.parse(saved));
    
    const savedApps = localStorage.getItem('careerFlow_apps');
    if (savedApps) setApplications(JSON.parse(savedApps));
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('careerFlow_profile', JSON.stringify(profile));
    localStorage.setItem('careerFlow_apps', JSON.stringify(applications));
  }, [profile, applications]);

  const addToTracker = (job: Job) => {
    if (applications.some(app => app.jobId === job.id)) return; // Prevent duplicates

    const newApp: Application = {
      id: Math.random().toString(36).substr(2, 9),
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      status: ApplicationStatus.Interested,
      notes: ''
    };
    setApplications([...applications, newApp]);
    // Optional: auto switch to tracker or show toast
  };

  const updateStatus = (id: string, status: ApplicationStatus) => {
    setApplications(apps => apps.map(app => app.id === id ? { ...app, status } : app));
  };

  const updateApplicationData = (id: string, data: Partial<Application>) => {
    setApplications(apps => apps.map(app => app.id === id ? { ...app, ...data } : app));
  };

  const removeApplication = (id: string) => {
    setApplications(apps => apps.filter(app => app.id !== id));
  };

  const NavItem = ({ id, icon: Icon, label, count }: { id: PageView, icon: any, label: string, count?: number }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all mb-1 ${
        activeTab === id 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon size={20} />
        <span className="font-medium">{label}</span>
      </div>
      {count !== undefined && count > 0 && (
        <span className="bg-slate-700 text-white text-xs px-2 py-0.5 rounded-full">{count}</span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0">
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            CareerFlow AI
          </h1>
          <p className="text-xs text-slate-500 mt-1">Agent-Assisted Job Hunt</p>
        </div>

        <nav className="flex-1 px-4 py-4 overflow-y-auto">
          <NavItem id="profile" icon={User} label="My Profile" />
          <NavItem id="search" icon={Briefcase} label="Job Discovery" />
          <NavItem id="tracker" icon={FileSpreadsheet} label="Tracker" count={applications.length} />
          <NavItem id="auto-apply" icon={Bot} label="Auto-Agent" />
        </nav>

        <div className="p-4 border-t border-slate-800">
           <div className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white">
                {profile.name ? profile.name.charAt(0) : 'U'}
              </div>
              <div className="flex-1 overflow-hidden">
                  <div className="text-sm font-medium truncate">{profile.name || 'User'}</div>
                  <div className="text-xs truncate">{profile.currentRole || 'Setup Profile'}</div>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 relative">
        <div className="max-w-7xl mx-auto h-full">
          {activeTab === 'profile' && <Profile profile={profile} setProfile={setProfile} />}
          {activeTab === 'search' && <JobSearch profile={profile} onAddToTracker={addToTracker} />}
          {activeTab === 'tracker' && <Tracker applications={applications} updateStatus={updateStatus} removeApplication={removeApplication} />}
          {activeTab === 'auto-apply' && <AutoApply applications={applications} profile={profile} updateApplicationData={updateApplicationData} />}
        </div>
      </main>
    </div>
  );
};

export default App;