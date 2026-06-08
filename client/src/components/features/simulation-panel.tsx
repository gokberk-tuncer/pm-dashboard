"use client";

import { 
  X, 
  WifiOff, 
  BatteryMedium, 
  CheckCircle2, 
  XCircle, 
  RefreshCw,
  Sliders,
  Terminal,
  Info
} from "lucide-react";
import { useDashboard } from "@/context/dashboard-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SimulationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SimulationPanel({ isOpen, onClose }: SimulationPanelProps) {
  const { triggerSimulation, devices, transactions } = useDashboard();

  if (!isOpen) return null;

  const onlineCount = devices.filter(d => d.networkStatus === "Online").length;

  const runTrigger = (type: "DISCONNECT" | "BATTERY_DRAIN" | "TXN_SUCCESS" | "TXN_FAIL" | "RESET") => {
    triggerSimulation(type);
  };

  const simulationCards = [
    {
      title: "POS Terminal Bağlantısını Kes",
      desc: "Rastgele seçilen aktif bir terminali çevrimdışı konuma getirin. Bu işlem CONNECTION_LOST hatası ve kritik alarm yaratır.",
      icon: WifiOff,
      color: "border-danger/30 text-danger hover:bg-danger/5 dark:hover:bg-danger/10",
      action: () => runTrigger("DISCONNECT"),
      disabled: onlineCount === 0
    },
    {
      title: "Batarya Seviyesini Düşür",
      desc: "Rastgele seçilen bir terminalin bataryasını %10'un altına veya %0'a (tamamen boş) düşürün.",
      icon: BatteryMedium,
      color: "border-warning/30 text-warning hover:bg-warning/5 dark:hover:bg-warning/10",
      action: () => runTrigger("BATTERY_DRAIN"),
      disabled: onlineCount === 0
    },
    {
      title: "Başarılı Ödeme Simülasyonu",
      desc: "Sisteme başarılı bir ödeme kaydı ekler. Günlük işlem sayılarını ve merchant hacimlerini günceller.",
      icon: CheckCircle2,
      color: "border-success/30 text-success hover:bg-success/5 dark:hover:bg-success/10",
      action: () => runTrigger("TXN_SUCCESS"),
      disabled: onlineCount === 0
    },
    {
      title: "Başarısız Ödeme Simülasyonu",
      desc: "Sisteme yetersiz bakiye, banka zaman aşımı gibi hata kodları içeren başarısız bir ödeme kaydı ekler.",
      icon: XCircle,
      color: "border-danger/30 text-danger hover:bg-danger/5 dark:hover:bg-danger/10",
      action: () => runTrigger("TXN_FAIL"),
      disabled: onlineCount === 0
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-card/95 border-l border-border h-full shadow-2xl flex flex-col backdrop-blur-md">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-lg leading-none">Simülasyon Konsolu</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="bg-muted/50 rounded-lg p-4 border border-border/50 text-xs space-y-2">
            <div className="flex items-center gap-2 text-foreground font-semibold">
              <Info className="h-4 w-4 text-primary" />
              <span>İnteraktif Operasyon Kontrolü</span>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Bu paneli kullanarak gerçek zamanlı telemetry durumlarını ve ödeme akışını simüle edebilirsiniz. Yapılan değişiklikler anında grafiklere, loglara ve uyarılara yansır.
            </p>
          </div>

          <div className="flex items-center justify-between bg-muted/30 rounded-lg p-3 border border-border/50">
            <div className="text-2xs space-y-0.5">
              <p className="text-muted-foreground">Aktif Terminaller</p>
              <p className="font-semibold text-sm text-foreground">{onlineCount} / {devices.length} Çevrimiçi</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => runTrigger("RESET")}
              className="h-8 px-2.5 gap-1.5 border-border hover:bg-muted text-xs font-semibold"
            >
              <RefreshCw className="h-3 w-3" /> Verileri Sıfırla
            </Button>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground">Simülasyon Olayları</h3>
            <div className="space-y-3">
              {simulationCards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <button
                    key={idx}
                    onClick={card.action}
                    disabled={card.disabled}
                    className={cn(
                      "w-full p-4 rounded-xl border text-left flex gap-3.5 transition-all duration-200",
                      card.disabled 
                        ? "opacity-40 cursor-not-allowed bg-muted/20 border-border" 
                        : cn("bg-card/50 border-border/80 shadow-sm hover:shadow-md", card.color)
                    )}
                  >
                    <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center border border-border shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-sm text-foreground leading-none">{card.title}</p>
                      <p className="text-2xs text-muted-foreground leading-normal">{card.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live log footer */}
        <div className="p-4 border-t border-border bg-muted/40">
          <div className="flex items-center gap-1.5 text-2xs font-semibold text-muted-foreground mb-2">
            <Terminal className="h-3.5 w-3.5" />
            <span>Operasyonel Aktivite Akışı</span>
          </div>
          <div className="h-20 bg-slate-950 rounded-lg p-2.5 text-[10px] font-mono text-emerald-400 overflow-y-auto space-y-1 leading-normal border border-slate-900">
            {transactions.slice(0, 3).map((t, idx) => (
              <div key={idx} className="truncate">
                {new Date(t.transactionTime).toLocaleTimeString()} - {t.merchantName} ({t.deviceId}) {t.transactionType === "Sale" ? "Satış" : t.transactionType} - {t.amount} {t.currency}: <span className={t.status === "Success" ? "text-emerald-400" : "text-rose-400"}>{t.status === "Success" ? "Başarılı" : "Başarısız"}</span>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="text-muted-foreground">Son işlem logu bulunmuyor...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
