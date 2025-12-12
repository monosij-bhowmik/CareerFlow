import React, { useState } from 'react';
import { Application, ApplicationStatus } from '../types';
import { FileSpreadsheet, ExternalLink, FileText, Trash2, CheckCircle2, Search, Filter } from 'lucide-react';

interface TrackerProps {
  applications: Application[];
  updateStatus: (id: string, status: ApplicationStatus) => void;
  removeApplication: (id: string) => void;
}

const Tracker: React.FC<TrackerProps> = ({ applications, updateStatus, removeApplication }) => {
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  const statusColors = {
    [ApplicationStatus.Interested]: 'bg-slate-700 text-slate-300',
    [ApplicationStatus.Preparing]: 'bg-blue-900/50 text-blue-300 border-blue-800',
    [ApplicationStatus.Applied]: 'bg-indigo-900/50 text-indigo-300 border-indigo-800',
    [ApplicationStatus.Interviewing]: 'bg-yellow-900/50 text-yellow-300 border-yellow-800',
    [ApplicationStatus.Offer]: 'bg-green-900/50 text-green-300 border-green-800',
    [ApplicationStatus.Rejected]: 'bg-red-900/50 text-red-300 border-red-800',
  };

  const filteredApplications = applications.filter(app => {
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const matchesSearch = 
      app.company.toLowerCase().includes(searchTerm.toLowerCase()) || 
      app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="text-green-500" /> Application Tracker
          </h2>
          <p className="text-slate-400 text-sm">Manage your pipeline. Changes are auto-saved to local storage.</p>
        </div>
        <div className="flex gap-2">
           <button className="bg-green-700 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
            <FileSpreadsheet size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-4 items-center bg-slate-800/50 p-4 rounded-lg border border-slate-700 backdrop-blur-sm">
         <div className="relative flex-1 w-full sm:w-auto">
             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={16} />
             <input 
                type="text" 
                placeholder="Filter by Company or Role..." 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
             />
         </div>
         <div className="relative min-w-[200px] w-full sm:w-auto">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={16} />
            <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-8 py-2 text-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            >
                <option value="All">All Statuses</option>
                {Object.values(ApplicationStatus).map(s => (
                    <option key={s} value={s}>{s}</option>
                ))}
            </select>
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-slate-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
         </div>
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-700 overflow-hidden flex-1 shadow-xl flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-sm relative">
            <thead className="bg-slate-800 text-slate-400 uppercase font-medium sticky top-0 z-10 shadow-md">
              <tr>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Documents</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredApplications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    {applications.length === 0 
                        ? "No active applications. Add jobs from the Search tab." 
                        : "No applications match your filters."}
                  </td>
                </tr>
              ) : (
                filteredApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-white">{app.company}</td>
                    <td className="px-6 py-4 text-slate-300">{app.jobTitle}</td>
                    <td className="px-6 py-4">
                      <select
                        value={app.status}
                        onChange={(e) => updateStatus(app.id, e.target.value as ApplicationStatus)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[app.status]} appearance-none cursor-pointer outline-none hover:opacity-80 transition-opacity`}
                      >
                        {Object.values(ApplicationStatus).map((status) => (
                          <option key={status} value={status} className="bg-slate-800 text-slate-300">
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                         {app.tailoredResume ? (
                             <span className="flex items-center gap-1 text-green-400 text-xs bg-green-900/20 px-2 py-1 rounded border border-green-900/50">
                                 <CheckCircle2 size={12} /> CV Ready
                             </span>
                         ) : (
                             <span className="text-slate-600 text-xs">--</span>
                         )}
                         {app.coverLetter ? (
                             <span className="flex items-center gap-1 text-green-400 text-xs bg-green-900/20 px-2 py-1 rounded border border-green-900/50">
                                 <CheckCircle2 size={12} /> CL Ready
                             </span>
                         ) : null}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => removeApplication(app.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors p-2 rounded hover:bg-slate-800"
                        title="Delete application"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-slate-800 px-6 py-3 border-t border-slate-700 text-xs text-slate-500 flex justify-between">
            <span>Showing {filteredApplications.length} of {applications.length} applications</span>
        </div>
      </div>
    </div>
  );
};

export default Tracker;