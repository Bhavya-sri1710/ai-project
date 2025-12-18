export interface Resume {
  id: number;
  candidate_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  file_name: string;
  file_path: string;
  file_type: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
  certifications: string[];
  total_experience_years: number;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface Education {
  degree: string;
  institution: string;
  year: string;
  field: string;
}

export interface Experience {
  title: string;
  company: string;
  duration: string;
  years: number;
  description: string;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  company: string | null;
  location: string | null;
  employment_type: string;
  required_skills: string[];
  preferred_skills: string[];
  min_experience_years: number;
  max_experience_years: number | null;
  required_education: string | null;
  skill_weight: number;
  experience_weight: number;
  education_weight: number;
  other_weight: number;
  status: 'draft' | 'active' | 'closed' | 'archived';
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface ScreeningResult {
  id: number;
  job_id: number;
  resume_id: number;
  overall_score: number;
  skill_match_score: number;
  experience_score: number;
  education_score: number;
  other_score: number;
  matched_skills: string[];
  missing_skills: string[];
  skill_analysis: string | null;
  experience_analysis: string | null;
  education_analysis: string | null;
  ai_summary: string | null;
  recommendation: string;
  strengths: string[];
  weaknesses: string[];
  status: string;
  screened_at: string;
  screened_by: string | null;
  job_title: string | null;
  candidate_name: string | null;
}

export interface DashboardOverview {
  summary: {
    total_jobs: number;
    active_jobs: number;
    total_resumes: number;
    total_screenings: number;
  };
  average_scores: {
    overall: number;
    skill_match: number;
    experience: number;
    education: number;
  };
  recommendations: {
    highly_recommended: number;
    recommended: number;
    consider: number;
    not_recommended: number;
  };
  recent_activity: Array<{
    id: number;
    job_id: number;
    resume_id: number;
    score: number;
    recommendation: string;
    screened_at: string;
  }>;
}
