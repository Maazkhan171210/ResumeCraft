export interface PersonalInfo {
  firstName: string;
  lastName: string;
  title: string;
  contact: {
    email: string;
    phone: string;
    location?: string;
    linkedin?: string;
    portfolio?: string;
  };
}

export interface ExperienceItem {
  id?: string;
  company: string;
  title: string;
  location?: string;
  start: string;
  end?: string;
  current?: boolean;
  bullets: string[];
}

export interface EducationItem {
  id?: string;
  institution: string;
  degree: string;
  field?: string;
  location?: string;
  start?: string;
  end?: string;
  gpa?: string;
}

export interface ProjectItem {
  id?: string;
  name: string;
  description: string;
  link?: string;
  technologies?: string[];
  bullets?: string[];
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary?: string;
  experience?: ExperienceItem[];
  education?: EducationItem[];
  skills?: string[];
  projects?: ProjectItem[];
  selectedTemplate: string;
}

export type ResumeStep = 
  | "personal" 
  | "summary" 
  | "experience" 
  | "education" 
  | "skills" 
  | "projects" 
  | "review";

export const STEPS: { id: ResumeStep; title: string; number: number }[] = [
  { id: "personal", title: "Personal", number: 1 },
  { id: "summary", title: "Summary", number: 2 },
  { id: "experience", title: "Experience", number: 3 },
  { id: "education", title: "Education", number: 4 },
  { id: "skills", title: "Skills", number: 5 },
  { id: "projects", title: "Projects", number: 6 },
  { id: "review", title: "Review", number: 7 }
];

export interface Template {
  id: string;
  name: string;
  description: string;
}
