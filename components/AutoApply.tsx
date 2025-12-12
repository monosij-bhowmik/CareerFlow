import React, { useState } from 'react';
import { Application, ApplicationStatus, UserProfile } from '../types';
import { tailorResume, generateCoverLetter } from '../services/gemini';
import { Bot, Play, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

interface AutoApplyProps {
  applications: Application[];
  profile: UserProfile;
  updateApplicationData: (id: string, data: Partial<Application>) => void;
}

const AutoApply: React.FC<AutoApplyProps> = ({ applications, profile, updateApplicationData }) => {
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  // Filter apps that need preparation
  const pendingApps = applications.filter(
    (app) => app.status === ApplicationStatus.Interested || app.status === ApplicationStatus.Preparing
  );

  const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const processApplication = async (app: Application) => {
    setProcessingId(app.id);
    addLog(`Starting processing for ${app.company}...`);

    // 1. Tailor Resume
    addLog(`Generating tailored resume for ${app.jobTitle}...`);
    // Note: In a real scenario, we'd need the full Job Description. 
    // Since our Job object might be simple, we'll simulate using a generic JD or the snippet we have.
    const mockJDSnippet = `Job Title: ${app.jobTitle} at ${app.company}. We are looking for...`; 
    
    const newResume = await tailorResume(profile.resumeText, mockJDSnippet);
    
    // 2. Generate Cover Letter
    addLog(`Drafting cover letter...`);
    const newCoverLetter = await generateCoverLetter(profile.resumeText, { 
        id: app.jobId, 
        title: app.jobTitle, 
        company: app.company, 
        location: '', 
        matchScore: 0, 
        source: 'Manual' 
    });

    // 3. Update State
    updateApplicationData(app.id, {
        tailoredResume: newResume,
        coverLetter: newCoverLetter,
        status: ApplicationStatus.Preparing // Ready to apply
    });

    addLog(`Completed preparation for ${app.company}.`);
    setProcessingId(null);
  };

  const runBatch = async () => {
    setIsBatchProcessing(true);
    setLogs([]);
    addLog("Batch Agent Started.");
    
    for (const app of pendingApps) {
        await processApplication(app);
        // Artificial delay for UX
        await new Promise(r => setTimeout(r, 1000));
    }
    
    addLog("Batch Agent Finished. All documents prepared.");
    setIsBatchProcessing(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Queue Column */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Bot className="text-purple-400" /> Auto-Agent
              </h2>
              <p className="text-slate-400 text-sm">Automatically tailor resumes and write cover letters for pending applications.</p>
            </div>
            <button
              onClick={runBatch}
              disabled={isBatchProcessing || pendingApps.length === 0}
              className={`px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-all ${
                isBatchProcessing 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/20'
              }`}
            >
              {isBatchProcessing ? <Loader2 className="animate-spin" /> : <Play fill="currentColor" />}
              {isBatchProcessing ? 'Agent Working...' : 'Start Batch Process'}
            </button>
          </div>

          <div className="space-y-3">
             <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Queue ({pendingApps.length})</h3>
             {pendingApps.length === 0 && (
                 <div className="p-8 text-center border-2 border-dashed border-slate-700 rounded-xl text-slate-500">
                     No pending applications in queue. Add jobs from Search.
                 </div>
             )}
             {pendingApps.map(app => (
                 <div key={app.id} className={`p-4 rounded-lg border flex justify-between items-center transition-all ${
                     processingId === app.id 
                        ? 'bg-purple-900/20 border-purple-500/50 shadow-md' 
                        : 'bg-slate-900 border-slate-700'
                 }`}>
                     <div>
                         <div className="font-bold text-white">{app.jobTitle}</div>
                         <div className="text-sm text-slate-400">{app.company}</div>
                     </div>
                     <div className="flex items-center gap-3">
                         {processingId === app.id && <span className="text-purple-400 text-sm animate-pulse">Processing...</span>}
                         <div className={`w-3 h-3 rounded-full ${processingId === app.id ? 'bg-purple-500 animate-ping' : 'bg-slate-600'}`}></div>
                     </div>
                 </div>
             ))}
          </div>
        </div>
      </div>

      {/* Terminal/Log Column */}
      <div className="bg-black rounded-xl border border-slate-800 p-4 font-mono text-xs overflow-hidden flex flex-col shadow-inner">
        <div className="flex items-center gap-2 text-slate-500 mb-2 pb-2 border-b border-slate-800">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="ml-2">Agent Logs</span>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 text-green-400">
            {logs.length === 0 && <span className="text-slate-600 opacity-50">Waiting for command...</span>}
            {logs.map((log, i) => (
                <div key={i}>{log}</div>
            ))}
            {isBatchProcessing && (
                <div className="animate-pulse">_</div>
            )}
        </div>
      </div>
      
      {/* Legal Disclaimer / Instruction */}
      <div className="lg:col-span-3 bg-blue-900/20 border border-blue-800 p-4 rounded-lg flex gap-4 items-start">
          <AlertCircle className="text-blue-400 shrink-0 mt-1" />
          <div className="text-sm text-blue-200">
              <strong>Note:</strong> Due to browser security restrictions, this web app cannot physically click "Submit" on external websites (LinkedIn, Workday, etc.). 
              <br/>
              This Agent prepares your <strong>Tailored Resume</strong> and <strong>Cover Letter</strong> for each role. You can then copy/paste these into the actual application portals.
          </div>
      </div>
    </div>
  );
};

export default AutoApply;