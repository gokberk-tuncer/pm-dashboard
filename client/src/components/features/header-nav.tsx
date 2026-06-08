"use client";

import { Cpu, Sliders } from "lucide-react";
import { Button } from "@/components/ui/button";
import NotificationBell from "./notification-bell";

interface HeaderNavProps {
  onOpenSimulation: () => void;
}

export default function HeaderNav({ onOpenSimulation }: HeaderNavProps) {
  return (
    <header className="h-16 border-b border-border bg-card/45 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2">
        <Cpu className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-semibold text-muted-foreground">/</span>
        <span className="text-xs font-semibold text-foreground">Operasyonel Genel Bakış</span>
      </div>

      {/* Action panel */}
      <div className="flex items-center gap-3">
        {/* Simulation trigger */}
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onOpenSimulation}
          className="h-9 px-3 gap-2 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary"
        >
          <Sliders className="h-4 w-4" />
          <span className="text-xs font-medium">Simülasyon Paneli</span>
        </Button>

        {/* Notification Bell */}
        <NotificationBell />

        {/* User profile info */}
        <div className="h-9 pl-3 border-l border-border flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-semibold text-xs">
            OP
          </div>
          <div className="hidden lg:block leading-none text-left">
            <p className="text-xs font-semibold">Operatör Paneli</p>
            <span className="text-[10px] text-muted-foreground">Yönetici Yetkisi</span>
          </div>
        </div>
      </div>
    </header>
  );
}
