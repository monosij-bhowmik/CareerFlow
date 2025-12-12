export interface UserProfile {
  name: string;
  currentRole: string;
  targetRoles: string; // Comma separated string of roles
  experienceYears: number;
  skills: string[];
  targetPackage: string; // e.g., "$150k - $180k"
  resumeText: string;
  performanceNotes: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salaryRange?: string;
  description?: string;
  url?: string;
  matchScore: number; // 0-100
  source: 'Search' | 'Manual';
}

export enum ApplicationStatus {
  Interested = 'Interested',
  Preparing = 'Preparing',
  Applied = 'Applied',
  Interviewing = 'Interviewing',
  Offer = 'Offer',
  Rejected = 'Rejected'
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  status: ApplicationStatus;
  appliedDate?: string;
  tailoredResume?: string;
  coverLetter?: string;
  notes?: string;
}

export type PageView = 'dashboard' | 'profile' | 'search' | 'tracker' | 'auto-apply';