import { Check } from "lucide-react";

interface WizardStep {
  label: string;
  description?: string;
}

interface WizardStepsProps {
  steps: WizardStep[];
  currentStep: number;
  className?: string;
}

export function WizardSteps({ steps, currentStep, className = "" }: WizardStepsProps) {
  return (
    <div className={`wizard-steps ${className}`} role="list" aria-label="Progress steps">
      {steps.map((step, idx) => {
        const isDone = idx < currentStep;
        const isActive = idx === currentStep;
        const isPending = idx > currentStep;

        return (
          <div key={idx} className="wizard-step" role="listitem">
            {idx > 0 && (
              <div className={`wizard-connector ${isDone ? "done" : "pending"}`} />
            )}
            <div
              className={`wizard-step-circle ${isDone ? "done" : isActive ? "active" : "pending"}`}
              aria-current={isActive ? "step" : undefined}
            >
              {isDone ? (
                <Check size={14} strokeWidth={3} />
              ) : (
                <span>{idx + 1}</span>
              )}
            </div>
            <span
              className={`wizard-step-label ${isPending ? "pending-label" : ""}`}
              aria-label={step.description || step.label}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
