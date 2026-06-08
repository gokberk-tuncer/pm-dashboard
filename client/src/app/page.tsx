"use client";

import { useDashboard } from "@/context/dashboard-context";
import { 
  Cpu, 
  CreditCard, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Battery, 
  Wifi, 
  Clock,
  ArrowRight,
  ShieldCheck,
  AlertOctagon
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip as ChartTooltip, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie 
} from "recharts";
import Link from "next/link";

const getPaymentMethodLabel = (method: string) => {
  switch (method) {
    case "Credit Card": return "Kredi Kartı";
    case "Debit Card": return "Banka Kartı";
    case "QR Payment": return "QR Ödeme";
    case "NFC / Contactless": return "NFC / Temassız";
    default: return method;
  }
};

export default function Home() {
  const { devices, transactions, alerts } = useDashboard();

  // Telemetry KPIs
  const totalDevices = devices.length;
  const onlineDevices = devices.filter(d => d.networkStatus === "Online").length;
  const weakSignalDevices = devices.filter(d => d.networkStatus === "Weak Signal").length;
  const offlineDevices = devices.filter(d => d.networkStatus === "Offline").length;
  const criticalDevices = devices.filter(d => d.healthStatus === "Critical").length;
  const warningDevices = devices.filter(d => d.healthStatus === "Warning").length;
  
  const avgBattery = totalDevices > 0 
    ? Math.round(devices.reduce((acc, curr) => acc + curr.batteryLevel, 0) / totalDevices) 
    : 0;

  const errorDevicesCount = devices.filter(d => d.lastErrorCode !== null).length;

  // Payment KPIs
  const totalTxns = transactions.length;
  const successTxns = transactions.filter(t => t.status === "Success");
  const successCount = successTxns.length;
  const failedCount = transactions.filter(t => t.status === "Failed").length;
  
  const totalVolume = transactions.reduce((acc, curr) => curr.status === "Success" ? acc + curr.amount : acc, 0);
  const avgTicketSize = successCount > 0 ? (totalVolume / successCount) : 0;
  const successRate = totalTxns > 0 ? Number(((successCount / totalTxns) * 100).toFixed(1)) : 0;
  
  const refundCount = transactions.filter(t => t.transactionType === "Refund").length;
  const voidCount = transactions.filter(t => t.transactionType === "Void").length;

  // Alert metrics
  const activeAlertsCount = alerts.filter(a => !a.isRead).length;

  // 1. Hourly transaction volume (successful & failed)
  // Let's assume transaction logs happen within the day (hour 08 to 17)
  const hourlyData = Array.from({ length: 10 }, (_, i) => {
    const targetHour = 8 + i;
    const hourLabel = `${String(targetHour).padStart(2, '0')}:00`;
    
    const hourTxns = transactions.filter(t => {
      const date = new Date(t.transactionTime);
      return date.getHours() === targetHour;
    });

    const successVol = hourTxns
      .filter(t => t.status === "Success")
      .reduce((sum, curr) => sum + curr.amount, 0);
      
    const failedVol = hourTxns
      .filter(t => t.status === "Failed")
      .reduce((sum, curr) => sum + curr.amount, 0);

    return {
      time: hourLabel,
      volume: Number(successVol.toFixed(2)),
      failedVolume: Number(failedVol.toFixed(2)),
      count: hourTxns.length
    };
  });

  // 2. Payment methods share
  const paymentMethods = ["Credit Card", "Debit Card", "QR Payment", "NFC / Contactless"];
  const methodColors = ["var(--primary)", "var(--info)", "var(--success)", "var(--warning)"];
  const methodData = paymentMethods.map(method => {
    const count = transactions.filter(t => t.paymentMethod === method).length;
    return { name: getPaymentMethodLabel(method), value: count };
  }).filter(m => m.value > 0);

  // 3. Merchant base distribution
  const merchants = Array.from(new Set(devices.map(d => d.merchantName)));
  const merchantColors = ["oklch(0.60 0.18 240)", "oklch(0.62 0.17 145)", "oklch(0.78 0.16 75)", "oklch(0.58 0.18 29)", "oklch(0.50 0.15 300)"];
  const merchantData = merchants.map(m => {
    const vol = transactions
      .filter(t => t.merchantName === m && t.status === "Success")
      .reduce((acc, curr) => acc + curr.amount, 0);
    return { name: m, volume: Number(vol.toFixed(2)) };
  }).sort((a, b) => b.volume - a.volume);

  // 4. Frequent payment failure reasons
  const failedTransactionsList = transactions.filter(t => t.status === "Failed");
  const uniqueErrors = Array.from(new Set(failedTransactionsList.map(t => t.responseCode))).filter(Boolean);
  const errorData = uniqueErrors.map(code => {
    const count = failedTransactionsList.filter(t => t.responseCode === code).length;
    return { name: code, count };
  }).sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Telemetry & Ödeme Genel Bakışı</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Paymore terminal filolarının gerçek zamanlı durum güncellemeleri ve mutabakat kontrolleri.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-2.5 py-1 text-xs gap-1.5 border-border bg-card">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            Canlı Senkronizasyon
          </Badge>
          <span className="text-2xs text-muted-foreground font-semibold">
            Son güncelleme: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Telemetry Core KPIs */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground">Terminal Filosu Sağlık Durumu</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Total Terminals Card */}
          <Card className="bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all border-border relative overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <span className="text-2xs font-semibold text-muted-foreground">Kayıtlı POS Cihazı</span>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-semibold">{totalDevices}</p>
                    <span className="text-2xs text-success font-semibold flex items-center gap-0.5">
                      <TrendingUp className="h-3 w-3" /> 100%
                    </span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <Cpu className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 text-2xs text-muted-foreground border-t border-border/50 pt-3">
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-success" /> {onlineDevices} Çevrimiçi</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-warning" /> {weakSignalDevices} Zayıf</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-danger" /> {offlineDevices} Çevrimdışı</span>
              </div>
            </CardContent>
          </Card>

          {/* Critical/Warning Devices Card */}
          <Card className="bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all border-border relative overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <span className="text-2xs font-semibold text-muted-foreground">Kritik Terminaller</span>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-semibold text-danger">{criticalDevices}</p>
                    {warningDevices > 0 && (
                      <span className="text-xs font-semibold text-warning">+{warningDevices} Uyarı</span>
                    )}
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-danger/10 flex items-center justify-center text-danger group-hover:scale-110 transition-transform">
                  <AlertTriangle className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-2xs text-muted-foreground border-t border-border/50 pt-3">
                <span>Müdahale gerektiren cihazlar</span>
                <Link href="/devices" className="text-primary hover:underline flex items-center gap-0.5 font-semibold">
                  Görüntüle <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Average Battery Card */}
          <Card className="bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all border-border relative overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <span className="text-2xs font-semibold text-muted-foreground">Ortalama Batarya</span>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-semibold">{avgBattery}%</p>
                    <span className="text-2xs text-muted-foreground">Stabil</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center text-success group-hover:scale-110 transition-transform">
                  <Battery className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 text-2xs text-muted-foreground border-t border-border/50 pt-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-success" />
                <span>Yedek batarya güç üniteleri aktif</span>
              </div>
            </CardContent>
          </Card>

          {/* Diagnostic Failures Card */}
          <Card className="bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all border-border relative overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <span className="text-2xs font-semibold text-muted-foreground">24h Hata Alan Cihazlar</span>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-semibold text-warning">{errorDevicesCount}</p>
                    <span className="text-[10px] text-muted-foreground font-semibold">Aktif hata kodu</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center text-warning group-hover:scale-110 transition-transform">
                  <Activity className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 text-2xs text-muted-foreground border-t border-border/50 pt-3 flex items-center justify-between">
                <span>Zaman aşımı, PIN, Sinyal hataları</span>
                <span className="font-semibold text-foreground">Canlı Teşhis</span>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

      {/* Payment settles KPIs */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground">Finansal Mutabakat ve Başarı Oranları</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Volume Card */}
          <Card className="bg-card/50 backdrop-blur-sm border-border hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <span className="text-2xs font-semibold text-muted-foreground">Bugünkü Toplam Ciro</span>
              <p className="text-2xl font-semibold mt-1">₺{totalVolume.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              <div className="flex items-center gap-1 text-2xs text-success font-semibold mt-2">
                <TrendingUp className="h-3 w-3" /> Düne göre %+12.4
              </div>
            </CardContent>
          </Card>

          {/* Success Rate Card */}
          <Card className="bg-card/50 backdrop-blur-sm border-border hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <span className="text-2xs font-semibold text-muted-foreground">Ödeme Başarı Oranı</span>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-semibold">{successRate}%</p>
                <span className="text-2xs text-muted-foreground font-semibold">Hedef: %95+</span>
              </div>
              <div className="mt-2.5">
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-success rounded-full transition-all duration-500" 
                    style={{ width: `${successRate}%` }} 
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Transactions Card */}
          <Card className="bg-card/50 backdrop-blur-sm border-border hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <span className="text-2xs font-semibold text-muted-foreground">Toplam İşlem Adedi</span>
              <p className="text-2xl font-semibold mt-1">{totalTxns}</p>
              <div className="mt-2 flex items-center justify-between text-2xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-success" /> {successCount} Başarılı</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-danger" /> {failedCount} Hatalı</span>
              </div>
            </CardContent>
          </Card>

          {/* Refund count / Average ticket size */}
          <Card className="bg-card/50 backdrop-blur-sm border-border hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <span className="text-2xs font-semibold text-muted-foreground">Ortalama Sepet Tutarı</span>
              <p className="text-2xl font-semibold mt-1">₺{avgTicketSize.toFixed(1)}</p>
              <div className="mt-2 text-2xs text-muted-foreground flex justify-between items-center">
                <span>İadeler: <span className="font-semibold text-foreground">{refundCount}</span></span>
                <span>İptaller: <span className="font-semibold text-foreground">{voidCount}</span></span>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

      {/* Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Hourly settling volume chart */}
        <Card className="lg:col-span-2 bg-card/45 backdrop-blur-sm border-border">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-sm font-semibold">Mutabakat Hacmi (Saatlik)</CardTitle>
                <CardDescription className="text-2xs">TL bazında anlık ödeme göstergeleri ve başarısız işlem hacimleri.</CardDescription>
              </div>
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20 text-[10px]">Bugün</Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-4 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="successGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="failedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--destructive)" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="var(--destructive)" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                <ChartTooltip 
                  contentStyle={{ 
                    backgroundColor: "var(--card)", 
                    borderColor: "var(--border)", 
                    borderRadius: "8px",
                    fontSize: "11px",
                    color: "var(--foreground)" 
                  }} 
                />
                <Area type="monotone" dataKey="volume" name="Başarılı Hacim" stroke="var(--primary)" fillOpacity={1} fill="url(#successGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="failedVolume" name="Başarısız Hacim" stroke="var(--destructive)" fillOpacity={1} fill="url(#failedGrad)" strokeWidth={1.5} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Methods and Error Codes Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6">
          
          {/* Payment method Share */}
          <Card className="bg-card/45 backdrop-blur-sm border-border flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Ödeme Yöntemleri Dağılımı</CardTitle>
              <CardDescription className="text-2xs">Kredi kartı, debit kart ve QR kod kullanım oranları.</CardDescription>
            </CardHeader>
            <CardContent className="h-[220px] flex items-center justify-between">
              <div className="w-[50%] h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={methodData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {methodData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={methodColors[index % methodColors.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-[45%] space-y-2 text-2xs">
                {methodData.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span 
                      className="h-2 w-2 rounded-full shrink-0" 
                      style={{ backgroundColor: methodColors[idx % methodColors.length] }} 
                    />
                    <span className="font-semibold truncate flex-1">{item.name}</span>
                    <span className="text-muted-foreground">{item.value} işlem</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Merchant Volume Performance */}
        <Card className="bg-card/45 backdrop-blur-sm border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Üye İşyeri Hacim Dağılımı</CardTitle>
            <CardDescription className="text-2xs">Üye işyerlerine göre TL bazında mutabakat dağılımı.</CardDescription>
          </CardHeader>
          <CardContent className="h-[240px] pt-4">
            {merchantData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-xs">Üye işyeri işlem verisi bulunamadı...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={merchantData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                  <XAxis type="number" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis dataKey="name" type="category" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} width={80} />
                  <ChartTooltip 
                    contentStyle={{ 
                      backgroundColor: "var(--card)", 
                      borderColor: "var(--border)", 
                      borderRadius: "8px",
                      fontSize: "11px" 
                    }} 
                  />
                  <Bar dataKey="volume" radius={[0, 4, 4, 0]} barSize={14}>
                    {merchantData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={merchantColors[index % merchantColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Most frequent failure response codes */}
        <Card className="bg-card/45 backdrop-blur-sm border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">En Sık Alınan Ödeme Hata Kodları</CardTitle>
            <CardDescription className="text-2xs">Mutabakat düşüşlerine sebep olan temel red kodları.</CardDescription>
          </CardHeader>
          <CardContent className="h-[240px] pt-4">
            {errorData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-xs gap-1.5 pt-6">
                <ShieldCheck className="h-8 w-8 text-success" />
                <p className="font-semibold text-foreground">Sıfır Hata Kaydı</p>
                <p className="text-3xs text-center px-6">Bugün yapılan tüm ödeme denemeleri başarıyla onaylandı.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={errorData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                  <ChartTooltip 
                    contentStyle={{ 
                      backgroundColor: "var(--card)", 
                      borderColor: "var(--border)", 
                      borderRadius: "8px",
                      fontSize: "11px" 
                    }} 
                  />
                  <Bar dataKey="count" fill="var(--destructive)" radius={[4, 4, 0, 0]} barSize={24} name="Hata Sayısı" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

      </div>
      
    </div>
  );
}
