import React, { useState } from 'react';
import { Job, UserProfile } from '../types';
import { findMatchingRoles } from '../services/gemini';
import { Search, MapPin, Building, Briefcase, Plus, Loader2, ExternalLink, ListPlus } from 'lucide-react';

interface JobSearchProps {
  profile: UserProfile;
  onAddToTracker: (job: Job) => void;
}

const JobSearch: React.FC<JobSearchProps> = ({ profile, onAddToTracker }) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleAutoSearch = async () => {
    setIsLoading(true);
    const foundJobs = await findMatchingRoles(profile);
    setJobs(foundJobs);
    setIsLoading(false);
  };

  const handleAddAll = () => {
    jobs.forEach(job => onAddToTracker(job));
  };

  const matchColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-slate-400';
  };

  const hasTargetRoles = profile.targetRoles && profile.targetRoles.trim().length > 0;
  const searchTarget = hasTargetRoles ? profile.targetRoles : profile.currentRole;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Job Discovery</h2>
          <p className="text-slate-400">
             Searching for <span className="text-indigo-400 font-semibold">{searchTarget || 'your profile matches'}</span> in India.
          </p>
          <p className="text-xs text-slate-500 mt-1">Targeting {profile.targetPackage} (flexible)</p>
        </div>
        <div className="flex gap-2">
            {jobs.length > 0 && (
                <button 
                    onClick={handleAddAll}
                    className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 border border-slate-600"
                    title="Add all found jobs to tracker for mass applying"
                >
                    <ListPlus size={20} />
                    Mass Add to Tracker
                </button>
            )}
            <button
            onClick={handleAutoSearch}
            disabled={isLoading || (!profile.currentRole && !profile.targetRoles)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
            Find Matches
            </button>
        </div>
      </div>

      {!profile.currentRole && !profile.targetRoles && (
        <div className="p-4 bg-yellow-900/20 border border-yellow-700/50 text-yellow-200 rounded-lg">
          Please complete your profile (specifically Target Roles or Current Role) to enable AI matching.
        </div>
      )}

      {jobs.length === 0 && !isLoading && (
        <div className="text-center py-20 bg-slate-800/50 rounded-xl border border-slate-700 border-dashed">
          <Briefcase className="mx-auto text-slate-600 mb-4" size={48} />
          <p className="text-slate-400">
             No jobs found yet. 
             {hasTargetRoles ? ' Searching specifically for your target roles.' : ' Click "Find Matches" to start.'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {jobs.map((job) => (
          <div key={job.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700 hover:border-indigo-500/50 transition-all shadow-sm group">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {job.url ? (
                        <a href={job.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:underline">
                             {job.title} <ExternalLink size={14} className="opacity-50"/>
                        </a>
                    ) : job.title}
                </h3>
                <div className="flex items-center gap-4 mt-2 text-slate-400 text-sm">
                  <span className="flex items-center gap-1"><Building size={14} /> {job.company}</span>
                  <span className="flex items-center gap-1"><MapPin size={14} /> {job.location}</span>
                  {job.salaryRange && <span className="bg-emerald-900/30 text-emerald-400 px-2 py-0.5 rounded text-xs border border-emerald-800/50">{job.salaryRange}</span>}
                </div>
              </div>
              <div className="text-right">
                <div className={`font-bold text-lg ${matchColor(job.matchScore)}`}>{job.matchScore}% Match</div>
                <button
                  onClick={() => onAddToTracker(job)}
                  className="mt-3 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ml-auto"
                >
                  <Plus size={16} /> Add to Tracker
                </button>
              </div>
            </div>
            {job.description && (
              <p className="mt-4 text-slate-400 text-sm line-clamp-2">{job.description}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default JobSearch;