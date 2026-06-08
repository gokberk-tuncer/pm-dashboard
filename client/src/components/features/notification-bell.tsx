"use client";

import { useState, useCallback } from "react";
import { Bell, X, AlertTriangle, Info, Zap, CheckCheck } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

import alertsData from "@/data/alerts.json";

/* ------------------------------------------------------------------ */
/* Types & helpers                                                      */
/* ------------------------------------------------------------------ */

interface Alert {
  id: string;
  deviceId: string | null;
  merchantName: string | null;
  severity: "Critical" | "Warning" | "Info";
  message: string;
  timestamp: string;
  category: string;
}

const alerts: Alert[] = alertsData as Alert[];

function formatRelativeTime(timestamp: string): string {
  const diffMin = Math.floor((Date.now() - new Date(timestamp).getTime()) / 60000);
  const diffHr = Math.floor(diffMin / 60);
  if (diffMin < 1) return "Az önce";
  if (diffMin < 60) return `${diffMin}dk önce`;
  if (diffHr < 24) return `${diffHr}sa önce`;
  return `${Math.floor(diffHr / 24)}g önce`;
}

const SEVERITY_META = {
  Critical: {
    label: "Kritik",
    icon: <Zap className="h-3.5 w-3.5" />,
    iconBg: "bg-danger/10",
    iconColor: "text-danger",
    badgeClass: "bg-danger/15 text-danger hover:bg-danger/15",
    dotClass: "bg-danger",
    tabBadge: "bg-danger text-danger-foreground",
  },
  Warning: {
    label: "Uyarı",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    iconBg: "bg-warning/10",
    iconColor: "text-warning",
    badgeClass: "bg-warning/15 text-warning-foreground hover:bg-warning/15",
    dotClass: "bg-warning",
    tabBadge: "bg-warning text-warning-foreground",
  },
  Info: {
    label: "Bilgi",
    icon: <Info className="h-3.5 w-3.5" />,
    iconBg: "bg-info/10",
    iconColor: "text-info",
    badgeClass: "bg-info/15 text-info hover:bg-info/15",
    dotClass: "bg-info",
    tabBadge: "bg-info text-info-foreground",
  },
} as const;

/* ------------------------------------------------------------------ */
/* Main component                                                       */
/* ------------------------------------------------------------------ */

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const unreadAlerts = alerts.filter((a) => !readIds.has(a.id));
  const unreadCount = unreadAlerts.length;
  const criticalUnread = unreadAlerts.filter((a) => a.severity === "Critical").length;

  const markAllRead = useCallback(() => {
    setReadIds(new Set(alerts.map((a) => a.id)));
  }, []);

  const dismiss = useCallback((id: string) => {
    setReadIds((prev) => new Set([...prev, id]));
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id="notification-bell-trigger"
        aria-label="Bildirimler"
        className={cn(
          "relative h-9 w-9 rounded-lg border flex items-center justify-center transition-all duration-200",
          "border-border hover:border-primary/30 hover:bg-primary/5 bg-card",
          open && "border-primary/30 bg-primary/5"
        )}
      >
        <Bell
          className={cn(
            "h-4 w-4 transition-colors",
            unreadCount > 0 ? "text-foreground" : "text-muted-foreground"
          )}
        />

        {/* Unread count badge */}
        {unreadCount > 0 && (
          <>
            <span
              className={cn(
                "absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full",
                "flex items-center justify-center text-[10px] font-bold leading-none pointer-events-none",
                criticalUnread > 0
                  ? "bg-danger text-danger-foreground"
                  : "bg-warning text-warning-foreground"
              )}
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>

            {/* Ping ring for critical alerts */}
            {criticalUnread > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-[18px] w-[18px] rounded-full bg-danger/50 animate-ping pointer-events-none" />
            )}
          </>
        )}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[390px] p-0 rounded-xl border-border shadow-2xl"
      >
        <AlertPanel
          readIds={readIds}
          onMarkAllRead={markAllRead}
          onDismiss={dismiss}
        />
      </PopoverContent>
    </Popover>
  );
}

/* ------------------------------------------------------------------ */
/* Alert panel (inside popover)                                        */
/* ------------------------------------------------------------------ */

function AlertPanel({
  readIds,
  onMarkAllRead,
  onDismiss,
}: {
  readIds: Set<string>;
  onMarkAllRead: () => void;
  onDismiss: (id: string) => void;
}) {
  const unreadCount = alerts.filter((a) => !readIds.has(a.id)).length;

  const countFor = (severity?: Alert["severity"]) =>
    alerts.filter(
      (a) => (severity ? a.severity === severity : true) && !readIds.has(a.id)
    ).length;

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-foreground" />
          <span className="text-sm font-semibold">Uyarılar</span>
          {unreadCount > 0 && (
            <Badge variant="secondary" className="px-1.5 py-0 text-[10px] font-bold h-5">
              {unreadCount} okunmamış
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <Button
              id="notification-mark-all-read"
              variant="ghost"
              size="sm"
              onClick={onMarkAllRead}
              className="h-7 px-2 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Tümünü oku
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <div className="px-3 pt-2 pb-1 border-b border-border">
          <TabsList className="h-8 bg-muted/50 p-0.5 gap-0.5">
            {(["all", "Critical", "Warning", "Info"] as const).map((key) => {
              const cnt = key === "all" ? countFor() : countFor(key);
              const meta = key !== "all" ? SEVERITY_META[key] : null;
              return (
                <TabsTrigger
                  key={key}
                  value={key}
                  id={`notification-tab-${key}`}
                  className="h-7 px-2.5 text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                >
                  {key === "all" ? "Tümü" : meta?.label}
                  {cnt > 0 && (
                    <span
                      className={cn(
                        "text-[9px] font-bold px-1 py-0.5 rounded-full leading-none",
                        key === "all" && "bg-muted-foreground/20 text-muted-foreground",
                        meta?.tabBadge
                      )}
                    >
                      {cnt}
                    </span>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {/* Tab contents */}
        {(["all", "Critical", "Warning", "Info"] as const).map((key) => {
          const filtered =
            key === "all" ? alerts : alerts.filter((a) => a.severity === key);
          return (
            <TabsContent key={key} value={key} className="mt-0 focus-visible:ring-0">
              <ScrollArea className="h-[340px]">
                <div className="divide-y divide-border px-2 py-1">
                  {filtered.length === 0 ? (
                    <div className="py-12 text-center text-sm text-muted-foreground">
                      Bu kategoride uyarı yok
                    </div>
                  ) : (
                    filtered.map((alert) => (
                      <AlertRow
                        key={alert.id}
                        alert={alert}
                        isRead={readIds.has(alert.id)}
                        onDismiss={onDismiss}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Single alert row                                                     */
/* ------------------------------------------------------------------ */

function AlertRow({
  alert,
  isRead,
  onDismiss,
}: {
  alert: Alert;
  isRead: boolean;
  onDismiss: (id: string) => void;
}) {
  const meta = SEVERITY_META[alert.severity];

  return (
    <div
      className={cn(
        "group relative flex items-start gap-3 px-2 py-3 rounded-lg transition-colors",
        !isRead && "bg-muted/40",
        "hover:bg-muted/60"
      )}
    >
      {/* Unread dot */}
      <span
        className={cn(
          "h-2 w-2 rounded-full shrink-0 mt-1.5",
          !isRead ? meta.dotClass : "opacity-0"
        )}
      />

      {/* Severity icon */}
      <div
        className={cn(
          "h-7 w-7 rounded-lg flex items-center justify-center shrink-0",
          meta.iconBg,
          meta.iconColor
        )}
      >
        {meta.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <Badge
            variant="outline"
            className={cn("text-[10px] font-bold px-1.5 py-0 h-4 border-0", meta.badgeClass)}
          >
            {meta.label}
          </Badge>
          <span className="text-[10px] text-muted-foreground">{alert.category}</span>
        </div>

        <p
          className={cn(
            "text-xs leading-snug",
            isRead ? "text-muted-foreground" : "text-foreground"
          )}
        >
          {alert.message}
        </p>

        <div className="flex items-center gap-2 mt-1">
          {alert.deviceId && (
            <Badge
              variant="secondary"
              className="text-[10px] font-mono px-1.5 py-0 h-4 rounded"
            >
              {alert.deviceId}
            </Badge>
          )}
          <span className="text-[10px] text-muted-foreground">
            {formatRelativeTime(alert.timestamp)}
          </span>
        </div>
      </div>

      {/* Dismiss */}
      <Button
        id={`notification-dismiss-${alert.id}`}
        variant="ghost"
        size="icon"
        onClick={() => onDismiss(alert.id)}
        title="Kapat"
        className="opacity-0 group-hover:opacity-100 h-6 w-6 shrink-0 text-muted-foreground hover:text-foreground transition-opacity"
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  );
}
