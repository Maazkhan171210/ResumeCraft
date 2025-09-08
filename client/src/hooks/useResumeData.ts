import { useState, useCallback } from "react";
import { ResumeData, ResumeStep, PersonalInfo, ExperienceItem, EducationItem, ProjectItem } from "../types/resume";

const initialPersonalInfo: PersonalInfo = {
  firstName: "",
  lastName: "",
  title: "",
  contact: {
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    portfolio: ""
  }
};

const initialResumeData: ResumeData = {
  personalInfo: initialPersonalInfo,
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  selectedTemplate: "classic-professional"
};

export function useResumeData() {
  const [currentStep, setCurrentStep] = useState<ResumeStep>("personal");
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);
  const [isLoading, setIsLoading] = useState(false);

  const updatePersonalInfo = useCallback((personalInfo: Partial<PersonalInfo>) => {
    setResumeData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, ...personalInfo }
    }));
  }, []);

  const updateSummary = useCallback((summary: string) => {
    setResumeData(prev => ({ ...prev, summary }));
  }, []);

  const updateExperience = useCallback((experience: ExperienceItem[]) => {
    setResumeData(prev => ({ ...prev, experience }));
  }, []);

  const updateEducation = useCallback((education: EducationItem[]) => {
    setResumeData(prev => ({ ...prev, education }));
  }, []);

  const updateSkills = useCallback((skills: string[]) => {
    setResumeData(prev => ({ ...prev, skills }));
  }, []);

  const updateProjects = useCallback((projects: ProjectItem[]) => {
    setResumeData(prev => ({ ...prev, projects }));
  }, []);

  const updateTemplate = useCallback((selectedTemplate: string) => {
    setResumeData(prev => ({ ...prev, selectedTemplate }));
  }, []);

  const updateData = useCallback((data: Partial<ResumeData>) => {
    setResumeData(prev => ({ ...prev, ...data }));
  }, []);

  const loadData = useCallback((data: ResumeData) => {
    setResumeData(data);
  }, []);

  return {
    currentStep,
    setCurrentStep,
    resumeData,
    isLoading,
    setIsLoading,
    updatePersonalInfo,
    updateSummary,
    updateExperience,
    updateEducation,
    updateSkills,
    updateProjects,
    updateTemplate,
    updateData,
    loadData
  };
}
