import { useState, useEffect } from "react";
import { useResumeData } from "../hooks/useResumeData";
import { useAutoSave } from "../hooks/useAutoSave";
import Header from "../components/Header";
import HorizontalStepper from "../components/HorizontalStepper";
import FormPanel from "../components/FormPanel";
import PreviewPanel from "../components/PreviewPanel";
import { ResumeData } from "../types/resume";

export default function ResumeBuilder() {
  const {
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
  } = useResumeData();

  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [autoSaveStatus, setAutoSaveStatus] = useState("All changes saved");
  
  // Auto-save functionality
  useAutoSave(resumeData, sessionId, setAutoSaveStatus);

  // Load saved data on mount
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const response = await fetch(`/api/autosave/${sessionId}`);
        if (response.ok) {
          const savedData: Partial<ResumeData> = await response.json();
          if (Object.keys(savedData).length > 0) {
            updateData(savedData);
          }
        }
      } catch (error) {
        console.error("Failed to load saved data:", error);
      }
    };

    loadSavedData();
  }, [sessionId, updateData]);

  return (
    <div className="min-h-screen bg-background">
      <Header 
        resumeData={resumeData}
        autoSaveStatus={autoSaveStatus}
      />
      
      <HorizontalStepper
        currentStep={currentStep}
        onStepClick={setCurrentStep}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 min-h-[800px]">
          <FormPanel
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
            resumeData={resumeData}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
            onUpdatePersonalInfo={updatePersonalInfo}
            onUpdateSummary={updateSummary}
            onUpdateExperience={updateExperience}
            onUpdateEducation={updateEducation}
            onUpdateSkills={updateSkills}
            onUpdateProjects={updateProjects}
            onUpdateTemplate={updateTemplate}
          />
          
          <PreviewPanel
            resumeData={resumeData}
            selectedTemplate={resumeData.selectedTemplate}
          />
        </div>
      </main>
    </div>
  );
}
