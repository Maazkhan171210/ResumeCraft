import { Save, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import StepIndicator from "./StepIndicator";
import { ResumeStep, ResumeData } from "../types/resume";
import { apiRequest } from "../lib/queryClient";

interface HeaderProps {
  currentStep: ResumeStep;
  resumeData: ResumeData;
  onExportPDF: () => void;
}

export default function Header({ currentStep, resumeData, onExportPDF }: HeaderProps) {
  const { toast } = useToast();

  const handleExportPDF = async () => {
    try {
      toast({
        title: "Generating PDF...",
        description: "Please wait while we create your resume PDF.",
      });

      // First, render the HTML
      const htmlResponse = await apiRequest("POST", "/api/render-html", {
        resumeData,
        templateName: resumeData.selectedTemplate
      });
      
      const { html } = await htmlResponse.json();

      // Then generate PDF
      const pdfResponse = await apiRequest("POST", "/api/export-pdf", { html });
      
      // Create download link
      const blob = await pdfResponse.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${resumeData.personalInfo.firstName}_${resumeData.personalInfo.lastName}_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "PDF Generated!",
        description: "Your resume has been downloaded successfully.",
      });
    } catch (error) {
      console.error("PDF export error:", error);
      toast({
        title: "Export Failed",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <FileText className="text-primary-foreground text-lg" />
            </div>
            <h1 className="text-xl font-bold text-foreground">ResumeCraft</h1>
          </div>
          
          <StepIndicator currentStep={currentStep} />

          <div className="flex items-center space-x-3">
            <div className="text-muted-foreground hover:text-foreground transition-colors flex items-center">
              <Save className="text-lg mr-2" />
              <span className="hidden sm:inline">Auto-saved</span>
            </div>
            <Button 
              onClick={handleExportPDF}
              className="bg-accent hover:bg-accent/90 text-accent-foreground"
              data-testid="button-export-pdf"
            >
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
