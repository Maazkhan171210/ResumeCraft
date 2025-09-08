import { ChevronRight } from "lucide-react";
import { STEPS, ResumeStep } from "../types/resume";
import { cn } from "@/lib/utils";

interface HorizontalStepperProps {
  currentStep: ResumeStep;
  onStepClick: (step: ResumeStep) => void;
}

export default function HorizontalStepper({ currentStep, onStepClick }: HorizontalStepperProps) {
  const currentStepNumber = STEPS.find(step => step.id === currentStep)?.number || 1;

  return (
    <div className="bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center py-4 overflow-x-auto scrollbar-hide">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center flex-shrink-0">
              <button
                onClick={() => onStepClick(step.id)}
                className={cn(
                  "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:bg-accent/50",
                  step.number === currentStepNumber 
                    ? "bg-primary text-primary-foreground" 
                    : step.number < currentStepNumber
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
                data-testid={`stepper-step-${step.id}`}
              >
                <div 
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
                    step.number === currentStepNumber 
                      ? "bg-primary-foreground/20 text-primary-foreground" 
                      : step.number < currentStepNumber
                      ? "bg-accent-foreground/20 text-accent-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {step.number}
                </div>
                <span className="whitespace-nowrap">{step.title}</span>
              </button>
              {index < STEPS.length - 1 && (
                <ChevronRight className="w-4 h-4 text-muted-foreground mx-2 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}