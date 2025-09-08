import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Plus, X, Sparkles, Trash2 } from "lucide-react";
import { STEPS, ResumeStep, ResumeData, PersonalInfo, ExperienceItem, EducationItem, ProjectItem, Template } from "../types/resume";
import { apiRequest } from "../lib/queryClient";
import { cn } from "@/lib/utils";

interface FormPanelProps {
  currentStep: ResumeStep;
  setCurrentStep: (step: ResumeStep) => void;
  resumeData: ResumeData;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  onUpdatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  onUpdateSummary: (summary: string) => void;
  onUpdateExperience: (experience: ExperienceItem[]) => void;
  onUpdateEducation: (education: EducationItem[]) => void;
  onUpdateSkills: (skills: string[]) => void;
  onUpdateProjects: (projects: ProjectItem[]) => void;
  onUpdateTemplate: (template: string) => void;
}

const templates: Template[] = [
  { id: "classic-professional", name: "Classic Professional", description: "Traditional, ATS-friendly" },
  { id: "modern-compact", name: "Modern Compact", description: "Two-column, space-efficient" },
  { id: "creative-portfolio", name: "Creative Portfolio", description: "Design-focused, colorful" }
];

export default function FormPanel({
  currentStep,
  setCurrentStep,
  resumeData,
  isLoading,
  setIsLoading,
  onUpdatePersonalInfo,
  onUpdateSummary,
  onUpdateExperience,
  onUpdateEducation,
  onUpdateSkills,
  onUpdateProjects,
  onUpdateTemplate
}: FormPanelProps) {
  const { toast } = useToast();
  const [newSkill, setNewSkill] = useState("");

  const currentStepData = STEPS.find(step => step.id === currentStep);
  const currentStepIndex = STEPS.findIndex(step => step.id === currentStep);

  const canGoNext = () => {
    switch (currentStep) {
      case "personal":
        return resumeData.personalInfo.firstName && 
               resumeData.personalInfo.lastName && 
               resumeData.personalInfo.title &&
               resumeData.personalInfo.contact.email &&
               resumeData.personalInfo.contact.phone;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStep(STEPS[currentStepIndex + 1].id);
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(STEPS[currentStepIndex - 1].id);
    }
  };

  const handleAIGenerate = async (type: string) => {
    setIsLoading(true);
    try {
      let response;
      
      switch (type) {
        case "summary":
          response = await apiRequest("POST", "/api/generate/summary", {
            personalInfo: resumeData.personalInfo,
            experience: resumeData.experience,
            targetJob: ""
          });
          const summaryData = await response.json();
          if (summaryData.summaries?.[0]?.text) {
            onUpdateSummary(summaryData.summaries[0].text);
          }
          break;
          
        case "skills":
          response = await apiRequest("POST", "/api/generate/skills", {
            personalInfo: resumeData.personalInfo,
            experience: resumeData.experience,
            targetJob: ""
          });
          const skillsData = await response.json();
          if (skillsData.skills) {
            onUpdateSkills([...resumeData.skills || [], ...skillsData.skills]);
          }
          break;
          
        case "bullets":
          // This will be handled per experience item
          break;
      }
      
      toast({
        title: "AI Generated Content",
        description: "Content has been generated successfully!",
      });
    } catch (error) {
      console.error("AI generation error:", error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate content. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddExperience = () => {
    const newExp: ExperienceItem = {
      id: Date.now().toString(),
      company: "",
      title: "",
      location: "",
      start: "",
      end: "",
      current: false,
      bullets: [""]
    };
    onUpdateExperience([...(resumeData.experience || []), newExp]);
  };

  const handleUpdateExperience = (id: string, updates: Partial<ExperienceItem>) => {
    const updated = (resumeData.experience || []).map(exp =>
      exp.id === id ? { ...exp, ...updates } : exp
    );
    onUpdateExperience(updated);
  };

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      onUpdateSkills([...(resumeData.skills || []), newSkill.trim()]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (index: number) => {
    const updated = (resumeData.skills || []).filter((_, i) => i !== index);
    onUpdateSkills(updated);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case "personal":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={resumeData.personalInfo.firstName}
                  onChange={(e) => onUpdatePersonalInfo({ firstName: e.target.value })}
                  data-testid="input-first-name"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={resumeData.personalInfo.lastName}
                  onChange={(e) => onUpdatePersonalInfo({ lastName: e.target.value })}
                  data-testid="input-last-name"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="title">Professional Title *</Label>
              <Input
                id="title"
                value={resumeData.personalInfo.title}
                onChange={(e) => onUpdatePersonalInfo({ title: e.target.value })}
                data-testid="input-title"
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Contact Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={resumeData.personalInfo.contact.email}
                    onChange={(e) => onUpdatePersonalInfo({ 
                      contact: { ...resumeData.personalInfo.contact, email: e.target.value }
                    })}
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={resumeData.personalInfo.contact.phone}
                    onChange={(e) => onUpdatePersonalInfo({ 
                      contact: { ...resumeData.personalInfo.contact, phone: e.target.value }
                    })}
                    data-testid="input-phone"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={resumeData.personalInfo.contact.location || ""}
                  onChange={(e) => onUpdatePersonalInfo({ 
                    contact: { ...resumeData.personalInfo.contact, location: e.target.value }
                  })}
                  data-testid="input-location"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="linkedin">LinkedIn Profile</Label>
                  <Input
                    id="linkedin"
                    value={resumeData.personalInfo.contact.linkedin || ""}
                    onChange={(e) => onUpdatePersonalInfo({ 
                      contact: { ...resumeData.personalInfo.contact, linkedin: e.target.value }
                    })}
                    data-testid="input-linkedin"
                  />
                </div>
                <div>
                  <Label htmlFor="portfolio">Portfolio Website</Label>
                  <Input
                    id="portfolio"
                    value={resumeData.personalInfo.contact.portfolio || ""}
                    onChange={(e) => onUpdatePersonalInfo({ 
                      contact: { ...resumeData.personalInfo.contact, portfolio: e.target.value }
                    })}
                    data-testid="input-portfolio"
                  />
                </div>
              </div>
            </div>

            {/* Template Selection */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Choose Template</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className={cn(
                      "border-2 rounded-lg p-3 text-center cursor-pointer transition-all hover:shadow-md",
                      resumeData.selectedTemplate === template.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-border"
                    )}
                    onClick={() => onUpdateTemplate(template.id)}
                    data-testid={`template-${template.id}`}
                  >
                    <div className="w-full h-20 bg-secondary rounded-md mb-2 flex items-center justify-center">
                      <div className="text-muted-foreground text-2xl">📄</div>
                    </div>
                    <h4 className="font-medium text-sm">{template.name}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{template.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "summary":
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="summary">Professional Summary</Label>
              <Textarea
                id="summary"
                value={resumeData.summary || ""}
                onChange={(e) => onUpdateSummary(e.target.value)}
                placeholder="Write a compelling summary of your professional background..."
                rows={6}
                data-testid="textarea-summary"
              />
            </div>

            <div className="bg-gradient-to-r from-primary/10 to-purple-600/10 rounded-lg p-4 border border-primary/20">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-primary to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Sparkles className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium mb-1">AI Assistant Ready</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    I can generate a professional summary based on your experience and target role.
                  </p>
                  <Button
                    onClick={() => handleAIGenerate("summary")}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-primary to-purple-600 text-white"
                    data-testid="button-generate-summary"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoading ? "Generating..." : "Generate Summary"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );

      case "skills":
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="newSkill">Add Skills</Label>
              <div className="flex gap-2">
                <Input
                  id="newSkill"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Enter a skill"
                  onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
                  data-testid="input-new-skill"
                />
                <Button onClick={handleAddSkill} data-testid="button-add-skill">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <Label>Current Skills</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {(resumeData.skills || []).map((skill, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {skill}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => handleRemoveSkill(index)}
                      data-testid={`remove-skill-${index}`}
                    />
                  </Badge>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-primary/10 to-purple-600/10 rounded-lg p-4 border border-primary/20">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-primary to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Sparkles className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium mb-1">AI Skill Suggestions</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Get relevant skill suggestions based on your role and experience.
                  </p>
                  <Button
                    onClick={() => handleAIGenerate("skills")}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-primary to-purple-600 text-white"
                    data-testid="button-suggest-skills"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoading ? "Generating..." : "Suggest Skills"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              This step is not yet implemented. Continue to see the preview update.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="w-full lg:w-2/5 space-y-6">
      {/* Step Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{currentStepData?.title} Information</CardTitle>
            <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
              Step {currentStepData?.number} of {STEPS.length}
            </span>
          </div>
          <CardDescription>
            {currentStep === "personal" && "Let's start with your basic contact information and professional title."}
            {currentStep === "summary" && "Create a compelling professional summary to highlight your key strengths."}
            {currentStep === "skills" && "Add the technical and soft skills that make you stand out."}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Form Content */}
      <Card>
        <CardContent className="pt-6">
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-4">
        <Button
          variant="ghost"
          onClick={handlePrevious}
          disabled={currentStepIndex === 0}
          data-testid="button-previous"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        
        <Button
          onClick={handleNext}
          disabled={currentStepIndex === STEPS.length - 1 || !canGoNext()}
          data-testid="button-next"
        >
          Next Step
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
