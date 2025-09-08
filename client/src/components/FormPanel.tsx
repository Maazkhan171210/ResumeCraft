import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Plus, X, Sparkles, Trash2, Briefcase, GraduationCap, FolderOpen } from "lucide-react";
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

      case "experience":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Work Experience</h3>
              <Button onClick={handleAddExperience} data-testid="button-add-experience">
                <Plus className="mr-2 h-4 w-4" />
                Add Experience
              </Button>
            </div>

            {(resumeData.experience || []).map((exp, index) => (
              <Card key={exp.id || index} className="p-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`company-${index}`}>Company Name *</Label>
                      <Input
                        id={`company-${index}`}
                        value={exp.company}
                        onChange={(e) => handleUpdateExperience(exp.id || index.toString(), { company: e.target.value })}
                        data-testid={`input-company-${index}`}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`title-${index}`}>Job Title *</Label>
                      <Input
                        id={`title-${index}`}
                        value={exp.title}
                        onChange={(e) => handleUpdateExperience(exp.id || index.toString(), { title: e.target.value })}
                        data-testid={`input-job-title-${index}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor={`start-${index}`}>Start Date *</Label>
                      <Input
                        id={`start-${index}`}
                        placeholder="MM/YYYY"
                        value={exp.start}
                        onChange={(e) => handleUpdateExperience(exp.id || index.toString(), { start: e.target.value })}
                        data-testid={`input-start-date-${index}`}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`end-${index}`}>End Date</Label>
                      <Input
                        id={`end-${index}`}
                        placeholder="MM/YYYY"
                        value={exp.end || ""}
                        onChange={(e) => handleUpdateExperience(exp.id || index.toString(), { end: e.target.value })}
                        disabled={exp.current}
                        data-testid={`input-end-date-${index}`}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`location-${index}`}>Location</Label>
                      <Input
                        id={`location-${index}`}
                        value={exp.location || ""}
                        onChange={(e) => handleUpdateExperience(exp.id || index.toString(), { location: e.target.value })}
                        data-testid={`input-job-location-${index}`}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Responsibilities & Achievements</Label>
                    {exp.bullets.map((bullet, bulletIndex) => (
                      <div key={bulletIndex} className="flex gap-2">
                        <Input
                          value={bullet}
                          onChange={(e) => {
                            const newBullets = [...exp.bullets];
                            newBullets[bulletIndex] = e.target.value;
                            handleUpdateExperience(exp.id || index.toString(), { bullets: newBullets });
                          }}
                          placeholder="Describe your achievement with metrics if possible"
                          data-testid={`input-bullet-${index}-${bulletIndex}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const newBullets = exp.bullets.filter((_, i) => i !== bulletIndex);
                            handleUpdateExperience(exp.id || index.toString(), { bullets: newBullets });
                          }}
                          data-testid={`button-remove-bullet-${index}-${bulletIndex}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newBullets = [...exp.bullets, ""];
                        handleUpdateExperience(exp.id || index.toString(), { bullets: newBullets });
                      }}
                      data-testid={`button-add-bullet-${index}`}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Bullet Point
                    </Button>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        if (exp.company && exp.title) {
                          try {
                            setIsLoading(true);
                            const response = await apiRequest("POST", "/api/generate/bullets", {
                              jobTitle: exp.title,
                              company: exp.company,
                              description: ""
                            });
                            const bulletData = await response.json();
                            if (bulletData.bullets) {
                              handleUpdateExperience(exp.id || index.toString(), { bullets: bulletData.bullets });
                            }
                            toast({
                              title: "AI Generated Bullets",
                              description: "Bullet points have been generated successfully!",
                            });
                          } catch (error) {
                            toast({
                              title: "Generation Failed",
                              description: "Failed to generate bullet points. Please try again.",
                              variant: "destructive"
                            });
                          } finally {
                            setIsLoading(false);
                          }
                        }
                      }}
                      disabled={isLoading || !exp.company || !exp.title}
                      data-testid={`button-generate-bullets-${index}`}
                    >
                      <Sparkles className="mr-2 h-4 w-4" />
                      AI Generate Bullets
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const updated = (resumeData.experience || []).filter((_, i) => i !== index);
                        onUpdateExperience(updated);
                      }}
                      data-testid={`button-remove-experience-${index}`}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove
                    </Button>
                  </div>
                </div>
              </Card>
            ))}

            {(!resumeData.experience || resumeData.experience.length === 0) && (
              <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                <Briefcase className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-2">No work experience added yet</p>
                <p className="text-sm text-muted-foreground">Click "Add Experience" to get started</p>
              </div>
            )}
          </div>
        );

      case "education":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Education</h3>
              <Button onClick={() => {
                const newEdu: EducationItem = {
                  id: Date.now().toString(),
                  institution: "",
                  degree: "",
                  field: "",
                  location: "",
                  start: "",
                  end: "",
                  gpa: ""
                };
                onUpdateEducation([...(resumeData.education || []), newEdu]);
              }} data-testid="button-add-education">
                <Plus className="mr-2 h-4 w-4" />
                Add Education
              </Button>
            </div>

            {(resumeData.education || []).map((edu, index) => (
              <Card key={edu.id || index} className="p-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`institution-${index}`}>Institution *</Label>
                      <Input
                        id={`institution-${index}`}
                        value={edu.institution}
                        onChange={(e) => {
                          const updated = (resumeData.education || []).map((item, i) =>
                            i === index ? { ...item, institution: e.target.value } : item
                          );
                          onUpdateEducation(updated);
                        }}
                        data-testid={`input-institution-${index}`}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`degree-${index}`}>Degree *</Label>
                      <Input
                        id={`degree-${index}`}
                        value={edu.degree}
                        onChange={(e) => {
                          const updated = (resumeData.education || []).map((item, i) =>
                            i === index ? { ...item, degree: e.target.value } : item
                          );
                          onUpdateEducation(updated);
                        }}
                        data-testid={`input-degree-${index}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`field-${index}`}>Field of Study</Label>
                      <Input
                        id={`field-${index}`}
                        value={edu.field || ""}
                        onChange={(e) => {
                          const updated = (resumeData.education || []).map((item, i) =>
                            i === index ? { ...item, field: e.target.value } : item
                          );
                          onUpdateEducation(updated);
                        }}
                        data-testid={`input-field-${index}`}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`edu-location-${index}`}>Location</Label>
                      <Input
                        id={`edu-location-${index}`}
                        value={edu.location || ""}
                        onChange={(e) => {
                          const updated = (resumeData.education || []).map((item, i) =>
                            i === index ? { ...item, location: e.target.value } : item
                          );
                          onUpdateEducation(updated);
                        }}
                        data-testid={`input-edu-location-${index}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor={`edu-start-${index}`}>Start Year</Label>
                      <Input
                        id={`edu-start-${index}`}
                        placeholder="YYYY"
                        value={edu.start || ""}
                        onChange={(e) => {
                          const updated = (resumeData.education || []).map((item, i) =>
                            i === index ? { ...item, start: e.target.value } : item
                          );
                          onUpdateEducation(updated);
                        }}
                        data-testid={`input-edu-start-${index}`}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`edu-end-${index}`}>End Year</Label>
                      <Input
                        id={`edu-end-${index}`}
                        placeholder="YYYY"
                        value={edu.end || ""}
                        onChange={(e) => {
                          const updated = (resumeData.education || []).map((item, i) =>
                            i === index ? { ...item, end: e.target.value } : item
                          );
                          onUpdateEducation(updated);
                        }}
                        data-testid={`input-edu-end-${index}`}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`gpa-${index}`}>GPA (Optional)</Label>
                      <Input
                        id={`gpa-${index}`}
                        placeholder="3.8"
                        value={edu.gpa || ""}
                        onChange={(e) => {
                          const updated = (resumeData.education || []).map((item, i) =>
                            i === index ? { ...item, gpa: e.target.value } : item
                          );
                          onUpdateEducation(updated);
                        }}
                        data-testid={`input-gpa-${index}`}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const updated = (resumeData.education || []).filter((_, i) => i !== index);
                        onUpdateEducation(updated);
                      }}
                      data-testid={`button-remove-education-${index}`}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove
                    </Button>
                  </div>
                </div>
              </Card>
            ))}

            {(!resumeData.education || resumeData.education.length === 0) && (
              <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                <GraduationCap className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-2">No education added yet</p>
                <p className="text-sm text-muted-foreground">Click "Add Education" to get started</p>
              </div>
            )}
          </div>
        );

      case "projects":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Projects</h3>
              <Button onClick={() => {
                const newProject: ProjectItem = {
                  id: Date.now().toString(),
                  name: "",
                  description: "",
                  link: "",
                  technologies: [],
                  bullets: []
                };
                onUpdateProjects([...(resumeData.projects || []), newProject]);
              }} data-testid="button-add-project">
                <Plus className="mr-2 h-4 w-4" />
                Add Project
              </Button>
            </div>

            {(resumeData.projects || []).map((project, index) => (
              <Card key={project.id || index} className="p-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`project-name-${index}`}>Project Name *</Label>
                      <Input
                        id={`project-name-${index}`}
                        value={project.name}
                        onChange={(e) => {
                          const updated = (resumeData.projects || []).map((item, i) =>
                            i === index ? { ...item, name: e.target.value } : item
                          );
                          onUpdateProjects(updated);
                        }}
                        data-testid={`input-project-name-${index}`}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`project-link-${index}`}>Project Link</Label>
                      <Input
                        id={`project-link-${index}`}
                        value={project.link || ""}
                        onChange={(e) => {
                          const updated = (resumeData.projects || []).map((item, i) =>
                            i === index ? { ...item, link: e.target.value } : item
                          );
                          onUpdateProjects(updated);
                        }}
                        placeholder="https://github.com/username/project"
                        data-testid={`input-project-link-${index}`}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor={`project-description-${index}`}>Description *</Label>
                    <Textarea
                      id={`project-description-${index}`}
                      value={project.description}
                      onChange={(e) => {
                        const updated = (resumeData.projects || []).map((item, i) =>
                          i === index ? { ...item, description: e.target.value } : item
                        );
                        onUpdateProjects(updated);
                      }}
                      placeholder="Brief description of the project and its impact"
                      rows={3}
                      data-testid={`textarea-project-description-${index}`}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Key Features & Achievements</Label>
                    {(project.bullets || []).map((bullet, bulletIndex) => (
                      <div key={bulletIndex} className="flex gap-2">
                        <Input
                          value={bullet}
                          onChange={(e) => {
                            const newBullets = [...(project.bullets || [])];
                            newBullets[bulletIndex] = e.target.value;
                            const updated = (resumeData.projects || []).map((item, i) =>
                              i === index ? { ...item, bullets: newBullets } : item
                            );
                            onUpdateProjects(updated);
                          }}
                          placeholder="Key feature or achievement"
                          data-testid={`input-project-bullet-${index}-${bulletIndex}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const newBullets = (project.bullets || []).filter((_, i) => i !== bulletIndex);
                            const updated = (resumeData.projects || []).map((item, i) =>
                              i === index ? { ...item, bullets: newBullets } : item
                            );
                            onUpdateProjects(updated);
                          }}
                          data-testid={`button-remove-project-bullet-${index}-${bulletIndex}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newBullets = [...(project.bullets || []), ""];
                        const updated = (resumeData.projects || []).map((item, i) =>
                          i === index ? { ...item, bullets: newBullets } : item
                        );
                        onUpdateProjects(updated);
                      }}
                      data-testid={`button-add-project-bullet-${index}`}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Feature
                    </Button>
                  </div>

                  <div className="flex justify-end pt-2 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const updated = (resumeData.projects || []).filter((_, i) => i !== index);
                        onUpdateProjects(updated);
                      }}
                      data-testid={`button-remove-project-${index}`}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove
                    </Button>
                  </div>
                </div>
              </Card>
            ))}

            {(!resumeData.projects || resumeData.projects.length === 0) && (
              <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                <FolderOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-2">No projects added yet</p>
                <p className="text-sm text-muted-foreground">Click "Add Project" to showcase your work</p>
              </div>
            )}
          </div>
        );

      case "review":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-medium mb-2">Review Your Resume</h3>
              <p className="text-muted-foreground">
                Review all your information before exporting. You can go back to any step to make changes.
              </p>
            </div>

            <div className="grid gap-4">
              <Card className="p-4">
                <h4 className="font-semibold text-sm text-muted-foreground mb-2">PERSONAL INFORMATION</h4>
                <p className="font-medium">{resumeData.personalInfo.firstName} {resumeData.personalInfo.lastName}</p>
                <p className="text-sm text-muted-foreground">{resumeData.personalInfo.title}</p>
                <p className="text-sm">{resumeData.personalInfo.contact.email}</p>
              </Card>

              {resumeData.summary && (
                <Card className="p-4">
                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">PROFESSIONAL SUMMARY</h4>
                  <p className="text-sm">{resumeData.summary}</p>
                </Card>
              )}

              {resumeData.experience && resumeData.experience.length > 0 && (
                <Card className="p-4">
                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">WORK EXPERIENCE</h4>
                  <p className="text-sm">{resumeData.experience.length} position{resumeData.experience.length !== 1 ? 's' : ''} added</p>
                </Card>
              )}

              {resumeData.education && resumeData.education.length > 0 && (
                <Card className="p-4">
                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">EDUCATION</h4>
                  <p className="text-sm">{resumeData.education.length} education record{resumeData.education.length !== 1 ? 's' : ''} added</p>
                </Card>
              )}

              {resumeData.skills && resumeData.skills.length > 0 && (
                <Card className="p-4">
                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">SKILLS</h4>
                  <p className="text-sm">{resumeData.skills.length} skill{resumeData.skills.length !== 1 ? 's' : ''} listed</p>
                </Card>
              )}

              {resumeData.projects && resumeData.projects.length > 0 && (
                <Card className="p-4">
                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">PROJECTS</h4>
                  <p className="text-sm">{resumeData.projects.length} project{resumeData.projects.length !== 1 ? 's' : ''} showcased</p>
                </Card>
              )}
            </div>

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">✓</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-green-900 mb-1">Ready to Export!</h4>
                  <p className="text-sm text-green-700">
                    Your resume looks great! Click "Export PDF" in the top navigation to download your professional resume.
                  </p>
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
            {currentStep === "experience" && "Add your work experience with achievements and AI-generated bullet points."}
            {currentStep === "education" && "Include your educational background and certifications."}
            {currentStep === "skills" && "Add the technical and soft skills that make you stand out."}
            {currentStep === "projects" && "Showcase your key projects and portfolio work."}
            {currentStep === "review" && "Review all sections before exporting your professional resume."}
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
