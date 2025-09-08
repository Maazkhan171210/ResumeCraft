import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Search, ZoomIn } from "lucide-react";
import { ResumeData } from "../types/resume";
import ClassicProfessional from "./templates/ClassicProfessional";
import ModernCompact from "./templates/ModernCompact";
import CreativePortfolio from "./templates/CreativePortfolio";

interface PreviewPanelProps {
  resumeData: ResumeData;
  selectedTemplate: string;
}

export default function PreviewPanel({ resumeData, selectedTemplate }: PreviewPanelProps) {
  const renderTemplate = () => {
    switch (selectedTemplate) {
      case "modern-compact":
        return <ModernCompact data={resumeData} />;
      case "creative-portfolio":
        return <CreativePortfolio data={resumeData} />;
      default:
        return <ClassicProfessional data={resumeData} />;
    }
  };

  const getTemplateName = () => {
    switch (selectedTemplate) {
      case "modern-compact":
        return "Modern Compact";
      case "creative-portfolio":
        return "Creative Portfolio";
      default:
        return "Classic Professional";
    }
  };

  return (
    <div className="w-full lg:w-3/5">
      <div className="sticky top-24">
        <Card className="overflow-hidden">
          {/* Preview Header */}
          <CardHeader className="bg-secondary border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Live Preview</h3>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">{getTemplateName()}</span>
                <ZoomIn className="w-4 h-4 text-muted-foreground cursor-pointer hover:text-foreground" />
              </div>
            </div>
          </CardHeader>

          {/* Resume Preview */}
          <CardContent className="p-8 bg-white" data-testid="resume-preview">
            <div className="max-w-[800px] mx-auto">
              {renderTemplate()}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
