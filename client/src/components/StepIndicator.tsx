import { STEPS, ResumeStep } from "../types/resume";
import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: ResumeStep;
}

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentStepNumber = STEPS.find(step => step.id === currentStep)?.number || 1;

  return (
    <div className="hidden md:flex items-center space-x-2">
      {STEPS.map((step, index) => (
        <div key={step.id} className="flex items-center">
          <div className="flex items-center space-x-1">
            <div 
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                step.number === currentStepNumber 
                  ? "bg-primary text-primary-foreground" 
                  : step.number < currentStepNumber
                  ? "bg-accent text-accent-foreground"
                  : "bg-muted text-muted-foreground"
              )}
              data-testid={`step-indicator-${step.number}`}
            >
              {step.number}
            </div>
            <span className="text-xs text-muted-foreground">{step.title}</span>
          </div>
          {index < STEPS.length - 1 && (
            <div className="w-8 h-px bg-border ml-2" />
          )}
        </div>
      ))}
    </div>
  );
}
