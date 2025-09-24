"use client";

import { Dashboard } from "@/components/dashboard";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ErrorBoundary } from "@/components/error-boundary";

export default function Home() {
  return (
    <ErrorBoundary>
      <TooltipProvider>
        <Dashboard />
      </TooltipProvider>
    </ErrorBoundary>
  );
}
