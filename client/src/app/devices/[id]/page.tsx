"use client";

import { use, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDashboard, Transaction, Device } from "@/context/dashboard-context";
import { 
  ArrowLeft, 
  Battery, 
  Wifi, 
  Cpu, 
  Building, 
  Calendar, 
  ShieldAlert, 
  Clock, 
  Activity, 
  History, 
  Terminal,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Settings,
  HardDrive
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell
} from "recharts";
import Link from "next/link";
import { cn } from "@/lib/utils";

// Mock history generator based on device status
const generateDeviceHistory = (device: Device) => {
  const points = 8;
  const data = [];
  const now = new Date();
  
  let signalBase = device.networkStatus === "Online" ? 85 : device.networkStatus === "Weak Signal" ? 35 : 0;
  let batteryBase = device.batteryLevel;

  for (let i = points - 1; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Add minor fluctuations
    const signalFluc = device.networkStatus !== "Offline" ? Math.round((Math.random() - 0.5) * 15) : 0;
    const batteryFluc = Math.max(0, Math.min(100, batteryBase - i * 2)); // simulate battery dropping slowly backwards in time
    
    data.push({
      time: timeStr,
      battery: Math.min(100, Math.max(0, Math.round(batteryFluc))),
      signal: Math.min(100, Math.max(0, Math.round(signalBase + (i > 0 ? signalFluc : 0))))
    });
  }
  return data;
};

export default function DeviceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { devices, transactions } = useDashboard();
  
  const deviceId = params.id as string;
  const device = devices.find(d => d.deviceId === deviceId);

  // Load state
  const [historyData, setHistoryData] = useState<any[]>([]);

  useEffect(() => {
    if (device) {
      setHistoryData(generateDeviceHistory(device));
    }
  }, [device]);

  const getHealthLabel = (status: string) => {
    switch (status) {
      case "Healthy": return "Sağlıklı";
      case "Warning": return "Uyarı";
      default: return "Kritik";
    }
  };

  const getNetworkStatusLabel = (status: string) => {
    switch (status) {
      case "Online": return "Çevrimiçi";
      case "Weak Signal": return "Zayıf Sinyal";
      default: return "Çevrimdışı";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Success": return "Başarılı";
      case "Failed": return "Başarısız";
      case "Reversed": return "Ters Kayıt";
      case "Pending": return "Beklemede";
      default: return status;
    }
  };

  const getTxnTypeLabel = (type: string) => {
    switch (type) {
      case "Sale": return "Satış";
      case "Refund": return "İade";
      case "Void": return "İptal";
      case "Reversal": return "Ters Kayıt";
      case "PreAuth": return "Ön Otorizasyon";
      default: return type;
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case "Credit Card": return "Kredi Kartı";
      case "Debit Card": return "Banka Kartı";
      case "QR Payment": return "QR Ödeme";
      case "NFC / Contactless": return "NFC / Temassız";
      default: return method;
    }
  };

  if (!device) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
        <Cpu className="h-16 w-16 text-muted-foreground animate-bounce" />
        <h2 className="text-xl font-semibold">Terminal Bulunamadı</h2>
        <p className="text-sm text-muted-foreground">ID değeri &quot;{deviceId}&quot; olan POS cihazı sistem kayıtlarında bulunmamaktadır.</p>
        <Button onClick={() => router.push("/devices")} variant="outline">
          Cihaz Listesine Dön
        </Button>
      </div>
    );
  }

  // Filter transactions for this device
  const deviceTxns = transactions.filter(t => t.deviceId === deviceId);
  const successTxns = deviceTxns.filter(t => t.status === "Success");
  const failedTxns = deviceTxns.filter(t => t.status === "Failed");
  const deviceVolume = successTxns.reduce((acc, curr) => acc + curr.amount, 0);

  // Response Code distribution
  const uniqueErrors = Array.from(new Set(failedTxns.map(t => t.responseCode))).filter(Boolean);
  const errorDistribution = uniqueErrors.map(code => {
    const count = failedTxns.filter(t => t.responseCode === code).length;
    return { name: code, count };
  }).sort((a, b) => b.count - a.count);

  const getHealthColor = (status: string) => {
    switch (status) {
      case "Healthy": return "text-success bg-success/10 border-success/20";
      case "Warning": return "text-warning bg-warning/10 border-warning/20";
      default: return "text-danger bg-danger/10 border-danger/20";
    }
  };

  // Generate logs
  const logs = [
    { time: "16:28:10", type: "SYSTEM", message: "Çekirdek teşhisi tamam. Uygulama sürümü doğrulandı." },
    { time: "16:10:02", type: "NETWORK", message: `Ağ bağlantısı yeniden kuruldu. Sinyal seviyesi: ${getNetworkStatusLabel(device.networkStatus)}` },
    ...(device.lastErrorCode ? [
      { time: "15:45:12", type: "ERROR", message: `Teşhis uyarı bayrağı: Kritik hata kodu ${device.lastErrorCode}` }
    ] : []),
    { time: "14:12:00", type: "SYSTEM", message: "Planlı yeniden başlatma başarıyla tamamlandı." },
    { time: "12:00:22", type: "POWER", message: `Yedek pil gücü kontrolü: %${device.batteryLevel}` },
    { time: "09:30:15", type: "NETWORK", message: "DNS çözümleme kontrolü. Ana ağ geçidi çözümlendi." },
    { time: "08:15:00", type: "SYSTEM", message: "Terminal başlatıldı. Güvenlik modülleri yüklendi." }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      
      {/* Back button & Page title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => router.push("/devices")}
            className="h-9 w-9 border-border"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight">{device.deviceId}</h1>
              <Badge variant="outline" className={cn("font-semibold px-2 py-0.5 text-xs", getHealthColor(device.healthStatus))}>
                {getHealthLabel(device.healthStatus)}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Üye işyeri kaydı: <span className="font-semibold text-foreground">{device.merchantName}</span>
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-2xs text-muted-foreground font-semibold">
          <Clock className="h-3.5 w-3.5" />
          <span>Son aktif kontrol: {new Date(device.lastSeen).toLocaleString("tr-TR")}</span>
        </div>
      </div>

      {/* Main Grid: Details & Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Device Information Card */}
        <Card className="bg-card/45 backdrop-blur-sm border-border">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Cpu className="h-4 w-4 text-primary" />
              <span>Terminal Özellikleri</span>
            </CardTitle>
            <CardDescription className="text-3xs">Donanım kayıtları ve yazılım sürümleri.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground flex items-center gap-1.5"><Building className="h-3.5 w-3.5" /> Üye İşyeri</span>
              <span className="font-semibold text-foreground">{device.merchantName}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground flex items-center gap-1.5"><Cpu className="h-3.5 w-3.5" /> Seri Numarası</span>
              <span className="font-mono font-semibold text-foreground">{device.serialNumber}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground flex items-center gap-1.5"><HardDrive className="h-3.5 w-3.5" /> Uygulama Sürümü</span>
              <span className="font-mono font-semibold text-foreground">v{device.appVersion}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground flex items-center gap-1.5"><Settings className="h-3.5 w-3.5" /> Otorizasyon Yazılımı</span>
              <span className="font-mono font-semibold text-foreground">v{device.firmwareVersion}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground flex items-center gap-1.5"><Wifi className="h-3.5 w-3.5" /> Ağ Durumu</span>
              <span className={cn(
                "font-semibold text-xs",
                device.networkStatus === "Online" ? "text-success" : device.networkStatus === "Weak Signal" ? "text-warning" : "text-danger"
              )}>{getNetworkStatusLabel(device.networkStatus)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground flex items-center gap-1.5"><Battery className="h-3.5 w-3.5" /> Yedek Pil</span>
              <span className={cn(
                "font-semibold text-xs",
                device.batteryLevel > 50 ? "text-success" : device.batteryLevel > 15 ? "text-warning" : "text-danger"
              )}>{device.batteryLevel}%</span>
            </div>
            {device.lastErrorCode && (
              <div className="flex justify-between items-center py-2 text-danger">
                <span className="flex items-center gap-1.5 font-semibold"><ShieldAlert className="h-3.5 w-3.5" /> Hata Kodu Bayrağı</span>
                <span className="font-semibold underline font-mono text-2xs">{device.lastErrorCode}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Telemetry charts: Battery & Signal */}
        <Card className="lg:col-span-2 bg-card/45 backdrop-blur-sm border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <span>Telemetri Grafiği (Son 8 Saat)</span>
            </CardTitle>
            <CardDescription className="text-3xs">Saatlik pil değişimi ve kablosuz sinyal dalgalanmaları.</CardDescription>
          </CardHeader>
          <CardContent className="h-[230px] pt-4">
            {historyData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-xs">Telemetri grafikleri yükleniyor...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="time" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <ChartTooltip 
                    contentStyle={{ 
                      backgroundColor: "var(--card)", 
                      borderColor: "var(--border)", 
                      borderRadius: "8px",
                      fontSize: "11px" 
                    }} 
                  />
                  <Line type="monotone" dataKey="battery" name="Pil Seviyesi %" stroke="var(--success)" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="signal" name="Sinyal Gücü %" stroke="var(--info)" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

      </div>

      {/* Grid: Financial status & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Diagnostic logs */}
        <Card className="bg-card/45 backdrop-blur-sm border-border flex flex-col h-[320px]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Terminal className="h-4 w-4 text-primary" />
              <span>Terminal Teşhis Günlüğü</span>
            </CardTitle>
            <CardDescription className="text-3xs">Son donanım ve bağlantı günlükleri.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 pt-2 font-mono text-[10px] space-y-2 leading-relaxed bg-slate-950/85 rounded-b-xl border-t border-border/20 text-slate-300">
            {logs.map((log, idx) => (
              <div key={idx} className="flex gap-2">
                <span className="text-slate-500 font-semibold shrink-0">{log.time}</span>
                <span className={cn(
                  "font-semibold shrink-0",
                  log.type === "ERROR" ? "text-rose-400" : log.type === "NETWORK" ? "text-sky-400" : "text-emerald-400"
                )}>[{log.type}]</span>
                <span className="text-slate-300">{log.message}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Device Payment KPIs & Top payments list */}
        <Card className="lg:col-span-2 bg-card/45 backdrop-blur-sm border-border flex flex-col h-[320px]">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <History className="h-4 w-4 text-primary" />
                  <span>Son Ödeme Hareketleri</span>
                </CardTitle>
                <CardDescription className="text-3xs">Bu POS terminalinin bugün gerçekleştirdiği mutabakat kayıtları.</CardDescription>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <div className="text-right">
                  <p className="text-muted-foreground text-3xs font-semibold leading-none">Bugünkü İşlemler</p>
                  <p className="text-sm mt-0.5">{device.todayTransactionCount} adet</p>
                </div>
                <div className="text-right border-l border-border pl-4">
                  <p className="text-muted-foreground text-3xs font-semibold leading-none">Bugünkü Hacim</p>
                  <p className="text-sm mt-0.5 text-success">₺{deviceVolume.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}</p>
                </div>
                <div className="text-right border-l border-border pl-4">
                  <p className="text-muted-foreground text-3xs font-semibold leading-none">Başarı Oranı</p>
                  <p className={cn(
                    "text-sm mt-0.5",
                    device.transactionSuccessRate >= 95 ? "text-success" : device.transactionSuccessRate >= 85 ? "text-warning" : "text-danger"
                  )}>{device.transactionSuccessRate}%</p>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            {deviceTxns.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-xs font-medium py-10">
                Bugün kaydedilmiş herhangi bir ödeme hareketi bulunmamaktadır.
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/20">
                  <TableRow className="border-border">
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2 pl-6">İşlem Kimliği</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2">Zaman</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2">Tip</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2">Yöntem</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2 text-right">Tutar</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2 text-center pr-6">Durum</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deviceTxns.slice(0, 5).map((txn) => (
                    <TableRow key={txn.transactionId} className="border-border hover:bg-muted/30">
                      <TableCell className="font-semibold pl-6 text-2xs text-foreground py-2">{txn.transactionId}</TableCell>
                      <TableCell className="text-3xs font-semibold text-muted-foreground">{new Date(txn.transactionTime).toLocaleTimeString("tr-TR")}</TableCell>
                      <TableCell className="text-2xs font-semibold">{getTxnTypeLabel(txn.transactionType)}</TableCell>
                      <TableCell className="text-2xs font-semibold text-muted-foreground">{getPaymentMethodLabel(txn.paymentMethod)}</TableCell>
                      <TableCell className="text-right text-2xs font-semibold text-foreground">₺{txn.amount.toFixed(2)}</TableCell>
                      <TableCell className="text-center pr-6">
                        <span className={cn(
                          "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold border",
                          txn.status === "Success" 
                            ? "text-success bg-success/10 border-success/20" 
                            : "text-danger bg-danger/10 border-danger/20"
                        )}>
                          {txn.status === "Success" ? <CheckCircle2 className="h-2.5 w-2.5" /> : <XCircle className="h-2.5 w-2.5" />}
                          <span>{getStatusLabel(txn.status)}</span>
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

      </div>

    </div>
  );
}
