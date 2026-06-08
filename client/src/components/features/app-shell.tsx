"use client";

import { useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DashboardProvider } from "@/context/dashboard-context";
import SidebarNav from "./sidebar-nav";
import HeaderNav from "./header-nav";
import SimulationPanel from "./simulation-panel";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [isSimulationOpen, setIsSimulationOpen] = useState(false);

  return (
    <DashboardProvider>
      <TooltipProvider>
        <div className="flex h-screen overflow-hidden bg-background text-foreground transition-colors duration-200">
          {/* Sidebar */}
          <SidebarNav />

          {/* Core Content Area */}
          <div className="flex-1 flex flex-col h-full overflow-hidden relative">
            {/* Header */}
            <HeaderNav onOpenSimulation={() => setIsSimulationOpen(true)} />

            {/* Scrollable Page Body */}
            <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-background">
              {children}
            </main>
          </div>

          {/* Simulation Drawer */}
          <SimulationPanel 
            isOpen={isSimulationOpen} 
            onClose={() => setIsSimulationOpen(false)} 
          />
        </div>
      </TooltipProvider>
    </DashboardProvider>
  );
}
