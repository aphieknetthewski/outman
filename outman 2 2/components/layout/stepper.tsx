"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
  id: number;
  label: string;
}

interface StepperProps {
  steps: Step[];
  current: number;
}

export function Stepper({ steps, current }: StepperProps) {
  return (
    <div className="bg-white border-b border-zinc-200 px-8 py-4">
      <div className="flex items-center max-w-3xl mx-auto">
        {steps.map((step, idx) => {
          const isComplete = step.id < current;
          const isActive = step.id === current;
          const isLast = idx === steps.length - 1;

          return (
            <div key={step.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold transition-all font-numeric",
                    isComplete && "bg-zinc-900 text-white",
                    isActive && "bg-zinc-900 text-white ring-4 ring-zinc-100",
                    !isComplete && !isActive && "bg-zinc-100 text-zinc-400"
                  )}
                >
                  {isComplete ? <Check className="w-3 h-3" strokeWidth={3} /> : step.id}
                </div>
                <span
                  className={cn(
                    "text-[13px] font-medium whitespace-nowrap",
                    (isActive || isComplete) && "text-zinc-900",
                    !isComplete && !isActive && "text-zinc-400"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {!isLast && (
                <div className="flex-1 h-px mx-4 bg-zinc-200 relative overflow-hidden">
                  <div
                    className={cn(
                      "absolute inset-y-0 left-0 bg-zinc-900 transition-all duration-500",
                      isComplete ? "w-full" : "w-0"
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
