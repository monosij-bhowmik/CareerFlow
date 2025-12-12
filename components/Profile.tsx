import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Save, User, FileText, TrendingUp, DollarSign, Target } from 'lucide-react';
import { analyzeProfile } from '../services/gemini';

interface ProfileProps {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}

const Profile: React.FC<ProfileProps> = ({ profile, setProfile }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleAnalyze = async () => {
    if (!profile.resumeText) return;
    setIsAnalyzing(true);
    const result = await analyzeProfile(profile.resumeText, profile.performanceNotes);
    setProfile({
      ...profile,
      skills: result.skills
    });
    setAiSuggestions(result.suggestions);
    setIsAnalyzing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white">
          <User className="text-indigo-400" /> Professional Profile
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-slate-400 text-sm">Full Name</label>
            <input
              name="name"
              value={profile.name}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g. Jane Doe"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-slate-400 text-sm">Current Role</label>
            <input
              name="currentRole"
              value={profile.currentRole}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g. Senior Product Manager"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
             <label className="text-slate-400 text-sm flex items-center gap-2">
               <Target size={14} className="text-indigo-400"/> Target Roles (Comma separated)
             </label>
             <input
               name="targetRoles"
               value={profile.targetRoles}
               onChange={handleChange}
               className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
               placeholder="e.g. Staff Software Engineer, Tech Lead, Engineering Manager"
             />
             <p className="text-xs text-slate-500">The AI will specifically search for these job titles in India.</p>
          </div>

          <div className="space-y-2">
            <label className="text-slate-400 text-sm">Years of Experience</label>
            <input
              name="experienceYears"
              type="number"
              value={profile.experienceYears}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-slate-400 text-sm flex items-center gap-2">
              <DollarSign size={14} /> Target Package
            </label>
            <input
              name="targetPackage"
              value={profile.targetPackage}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g. $180k Base + Equity"
            />
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <label className="text-slate-400 text-sm flex items-center gap-2">
            <FileText size={14} /> Resume / CV Text
          </label>
          <textarea
            name="resumeText"
            value={profile.resumeText}
            onChange={handleChange}
            rows={8}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
            placeholder="Paste your full resume text here..."
          />
        </div>

        <div className="mt-6 space-y-2">
          <label className="text-slate-400 text-sm flex items-center gap-2">
            <TrendingUp size={14} /> Performance Notes / Achievements
          </label>
          <textarea
            name="performanceNotes"
            value={profile.performanceNotes}
            onChange={handleChange}
            rows={4}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
            placeholder="Key wins, metrics, performance review feedback..."
          />
        </div>

        <div className="mt-6 flex gap-4">
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
              isAnalyzing ? 'bg-indigo-800 text-indigo-300' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {isAnalyzing ? 'Analyzing...' : 'Analyze Profile'}
          </button>
        </div>

        {aiSuggestions && (
          <div className="mt-6 p-4 bg-indigo-900/20 border border-indigo-500/30 rounded-lg">
            <h3 className="text-indigo-400 font-semibold mb-2">AI Career Agent Suggestions</h3>
            <p className="text-slate-300 leading-relaxed">{aiSuggestions}</p>
          </div>
        )}

        {profile.skills.length > 0 && (
          <div className="mt-6">
            <h3 className="text-slate-400 text-sm mb-3">Detected Skills</h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-slate-700 text-slate-200 rounded-full text-xs">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;