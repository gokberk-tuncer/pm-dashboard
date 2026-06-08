"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Cpu,
  CreditCard,
  AlertTriangle,
  TrendingUp,
  Settings,
  HelpCircle,
  Activity
} from "lucide-react";
import { useDashboard } from "@/context/dashboard-context";
import { cn } from "@/lib/utils";

export default function SidebarNav() {
  const pathname = usePathname();
  const { alerts, devices } = useDashboard();
  const onlineCount = devices.filter(d => d.networkStatus === "Online").length;
  const totalCount = devices.length;

  // Only count unread and critical/warning alerts
  const activeAlertCount = alerts.filter(a => !a.isRead && (a.severity === "Critical" || a.severity === "Warning")).length;

  const links = [
    { name: "Genel Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Cihaz Listesi", href: "/devices", icon: Cpu },
    { name: "İşlem Geçmişi", href: "/transactions", icon: CreditCard },
  ];

  return (
    <aside className="w-64 border-r border-border bg-card/60 backdrop-blur-md hidden md:flex flex-col h-screen sticky top-0">
      {/* Brand logo */}
      <div className="h-16 px-6 border-b border-border flex items-center gap-3">
        <img className="h-5 w-fit" src="/logo.png" />
        <span className="text-[10px] text-muted-foreground font-medium tracking-widest">Telemetri Merkezi</span>
      </div>

      {/* Main navigation links */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
          const Icon = link.icon;

          return (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative group",
                isActive
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/10"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{link.name}</span>

              {link.name === "Cihaz Listesi" && activeAlertCount > 0 && (
                <span className={cn(
                  "ml-auto px-2 py-0.5 text-2xs rounded-full font-semibold transition-all",
                  isActive
                    ? "bg-primary-foreground text-primary"
                    : "bg-danger text-danger-foreground animate-pulse"
                )}>
                  {activeAlertCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer / System Status */}
      <div className="p-4 border-t border-border space-y-4">
        <div className="bg-muted/50 rounded-lg p-3 border border-border/50 text-2xs space-y-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-success animate-ping" />
            <span className="text-sm font-semibold text-foreground">Canlı Telemetry Bağlantısı</span>
          </div>
          <p className="text-xs text-muted-foreground leading-snug">
            {onlineCount}/{totalCount} terminale bağlanıldı.{" "}
            {onlineCount === totalCount ? "Operasyonel durum sağlıklı." : `${totalCount - onlineCount} terminal çevrimdışı.`}
          </p>
        </div>
      </div>
    </aside>
  );
}
