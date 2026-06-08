"use client";

import { useParams as useNextParams, useRouter as useNextRouter } from "next/navigation";
import { useDashboard, Device, Transaction } from "@/context/dashboard-context";
import { 
  ArrowLeft, 
  Store, 
  Cpu, 
  CheckCircle2, 
  XCircle, 
  TrendingUp, 
  Coins, 
  CreditCard,
  ShieldCheck,
  Signal,
  Wifi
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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
  Cell
} from "recharts";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function MerchantDetailPage() {
  const params = useNextParams();
  const router = useNextRouter();
  const { devices, transactions } = useDashboard();

  const merchantId = params.id as string;
  const merchantName = decodeURIComponent(merchantId);

  // Filter devices & transactions belonging to this merchant
  const merchantDevices = devices.filter(d => d.merchantName === merchantName);
  const merchantTxns = transactions.filter(t => t.merchantName === merchantName);

  const getNetworkStatusLabel = (status: string) => {
    switch (status) {
      case "Online": return "Çevrimiçi";
      case "Weak Signal": return "Zayıf Sinyal";
      default: return "Çevrimdışı";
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

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Success": return "Başarılı";
      case "Failed": return "Başarısız";
      case "Reversed": return "Ters Kayıt";
      case "Pending": return "Beklemede";
      default: return status;
    }
  };

  if (merchantDevices.length === 0 && merchantTxns.length === 0) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
        <Store className="h-16 w-16 text-muted-foreground animate-bounce" />
        <h2 className="text-xl font-semibold">Üye İşyeri Bulunamadı</h2>
        <p className="text-sm text-muted-foreground">&quot;{merchantName}&quot; üye işyerine ait kayıtlı aktif POS terminali bulunmamaktadır.</p>
        <Button onClick={() => router.push("/")} variant="outline">
          Gösterge Paneline Dön
        </Button>
      </div>
    );
  }

  // Calculate Metrics
  const totalDevices = merchantDevices.length;
  const onlineDevices = merchantDevices.filter(d => d.networkStatus === "Online").length;
  const todayTxnsCount = merchantTxns.length;
  const successTxns = merchantTxns.filter(t => t.status === "Success");
  const failedTxns = merchantTxns.filter(t => t.status === "Failed");
  
  const todayVolume = successTxns.reduce((sum, curr) => sum + curr.amount, 0);
  const successRate = todayTxnsCount > 0 
    ? Number(((successTxns.length / todayTxnsCount) * 100).toFixed(1)) 
    : 0;

  // Sorting devices by highest transaction volume and most errors
  const highestVolumeDevices = [...merchantDevices].sort((a, b) => b.todayTransactionVolume - a.todayTransactionVolume);
  const lowPerformanceDevices = [...merchantDevices]
    .filter(d => d.transactionSuccessRate < 95)
    .sort((a, b) => a.transactionSuccessRate - b.transactionSuccessRate);

  // Response Code distribution
  const uniqueErrors = Array.from(new Set(failedTxns.map(t => t.responseCode))).filter(Boolean);
  const errorDistribution = uniqueErrors.map(code => {
    const count = failedTxns.filter(t => t.responseCode === code).length;
    return { name: code, count };
  }).sort((a, b) => b.count - a.count);

  const errorColors = ["oklch(0.55 0.18 29)", "oklch(0.60 0.18 29)", "oklch(0.65 0.16 29)"];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => router.back()}
            className="h-9 w-9 border-border"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight">{merchantName}</h1>
              <Badge variant="outline" className="font-semibold px-2 py-0.5 text-xs bg-primary/10 text-primary border-primary/20">
                Üye İşyeri Profili
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {totalDevices} kayıtlı POS terminali için mutabakat metrikleri.
            </p>
          </div>
        </div>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Devices */}
        <Card className="bg-card/50 border-border hover:shadow-md transition-all">
          <CardContent className="p-5 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-3xs font-semibold tracking-wider text-muted-foreground">Cihaz Sayısı</span>
              <p className="text-2xl font-semibold">{totalDevices} POS</p>
              <p className="text-[10px] text-muted-foreground font-semibold">{onlineDevices} çevrimiçi terminal</p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Cpu className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        {/* Volume */}
        <Card className="bg-card/50 border-border hover:shadow-md transition-all">
          <CardContent className="p-5 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-3xs font-semibold tracking-wider text-muted-foreground">Mutabakat Hacmi</span>
              <p className="text-2xl font-semibold text-success">₺{todayVolume.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}</p>
              <p className="text-[10px] text-muted-foreground font-semibold">Bugünkü mutabakat tutarı</p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-success/10 flex items-center justify-center text-success">
              <Coins className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        {/* Transactions count */}
        <Card className="bg-card/50 border-border hover:shadow-md transition-all">
          <CardContent className="p-5 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-3xs font-semibold tracking-wider text-muted-foreground">Toplam Ödeme</span>
              <p className="text-2xl font-semibold">{todayTxnsCount} işlem</p>
              <p className="text-[10px] text-muted-foreground font-semibold">{successTxns.length} adet başarılı otorizasyon</p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-info/10 flex items-center justify-center text-info">
              <CreditCard className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        {/* Success Rate */}
        <Card className="bg-card/50 border-border hover:shadow-md transition-all">
          <CardContent className="p-5 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-3xs font-semibold tracking-wider text-muted-foreground">Geçit Başarı Oranı</span>
              <p className={cn(
                "text-2xl font-semibold",
                successRate >= 95 ? "text-success" : successRate >= 85 ? "text-warning" : "text-danger"
              )}>{successRate}%</p>
              <p className="text-[10px] text-muted-foreground font-semibold">{failedTxns.length} reddedilen ödeme</p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Inner lists / details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* High Volume Devices */}
        <Card className="bg-card/45 backdrop-blur-sm border-border flex flex-col h-[320px]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Cpu className="h-4 w-4 text-primary" />
              <span>En Yüksek Hacimli POS Cihazları</span>
            </CardTitle>
            <CardDescription className="text-3xs">En yüksek mutabakat hacmi üreten POS terminalleri.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            <Table>
              <TableHeader className="bg-muted/20">
                <TableRow className="border-border">
                  <TableHead className="text-3xs font-semibold text-muted-foreground py-2 pl-6">Cihaz Kimliği</TableHead>
                  <TableHead className="text-3xs font-semibold text-muted-foreground py-2">Ağ</TableHead>
                  <TableHead className="text-3xs font-semibold text-muted-foreground py-2 text-right">İşlem Sayısı</TableHead>
                  <TableHead className="text-3xs font-semibold text-muted-foreground py-2 text-right pr-6">Hacim</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {highestVolumeDevices.slice(0, 5).map((device) => (
                  <TableRow key={device.deviceId} className="border-border hover:bg-muted/30">
                    <TableCell className="font-semibold pl-6 text-2xs text-foreground py-2.5">
                      <Link href={`/devices/${device.deviceId}`} className="hover:underline">
                        {device.deviceId}
                      </Link>
                    </TableCell>
                    <TableCell className="text-2xs font-semibold text-muted-foreground">
                      <span className={cn(
                        "inline-flex items-center gap-1",
                        device.networkStatus === "Online" ? "text-success" : device.networkStatus === "Weak Signal" ? "text-warning" : "text-danger"
                      )}>
                        <Wifi className="h-3 w-3" /> {getNetworkStatusLabel(device.networkStatus)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-2xs font-semibold text-foreground">{device.todayTransactionCount}</TableCell>
                    <TableCell className="text-right text-2xs font-semibold text-foreground pr-6">₺{device.todayTransactionVolume.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Low performance / most errors devices */}
        <Card className="bg-card/45 backdrop-blur-sm border-border flex flex-col h-[320px]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Cpu className="h-4 w-4 text-warning" />
              <span>En Düşük Performanslı POS Cihazları</span>
            </CardTitle>
            <CardDescription className="text-3xs">Başarı oranı %95'in altına düşen POS terminalleri.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            {lowPerformanceDevices.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-xs gap-1.5 py-10">
                <ShieldCheck className="h-8 w-8 text-success" />
                <p className="font-semibold text-foreground">Tüm Cihazlar İyi Çalışıyor</p>
                <p className="text-3xs text-center px-6">Bugün tüm aktif terminallerin başarı oranı %95'in üzerinde gerçekleşti.</p>
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/20">
                  <TableRow className="border-border">
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2 pl-6">Cihaz Kimliği</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2">Son Hata</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2 text-right">Hacim</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2 text-right pr-6">Başarı Oranı</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lowPerformanceDevices.slice(0, 5).map((device) => (
                    <TableRow key={device.deviceId} className="border-border hover:bg-muted/30">
                      <TableCell className="font-semibold pl-6 text-2xs text-foreground py-2.5">
                        <Link href={`/devices/${device.deviceId}`} className="hover:underline">
                          {device.deviceId}
                        </Link>
                      </TableCell>
                      <TableCell className="text-2xs font-mono font-semibold text-danger">{device.lastErrorCode || "Bulunmuyor"}</TableCell>
                      <TableCell className="text-right text-2xs font-semibold text-foreground">₺{device.todayTransactionVolume.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}</TableCell>
                      <TableCell className="text-right text-2xs font-semibold text-danger pr-6">%{device.transactionSuccessRate}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Most frequent failed response codes */}
        <Card className="bg-card/45 backdrop-blur-sm border-border flex flex-col h-[280px]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <XCircle className="h-4 w-4 text-danger" />
              <span>Hata Kodu Dağılımları</span>
            </CardTitle>
            <CardDescription className="text-3xs">Bu üye işyeri için reddedilen işlemlerin dağılımı.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto pt-2">
            {errorDistribution.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-xs gap-1.5 py-6">
                <ShieldCheck className="h-8 w-8 text-success" />
                <p className="font-semibold text-foreground">Reddedilen İşlem Bulunmamaktadır</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={errorDistribution}>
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
                  <Bar dataKey="count" fill="var(--destructive)" radius={[4, 4, 0, 0]} barSize={20}>
                    {errorDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={errorColors[index % errorColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Recent merchant transactions log */}
        <Card className="lg:col-span-2 bg-card/45 backdrop-blur-sm border-border flex flex-col h-[280px]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" />
              <span>Son İşlemler</span>
            </CardTitle>
            <CardDescription className="text-3xs">Bu üye işyerinin POS cihazlarından geçen mutabakatlı ödemeler.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            {merchantTxns.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-xs font-semibold">
                Bugün kaydedilmiş herhangi bir mutabakat işlemi bulunmamaktadır.
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/20">
                  <TableRow className="border-border">
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2 pl-6">İşlem Kimliği</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2">Cihaz Kimliği</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2">Tip</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2 text-right">Tutar</TableHead>
                    <TableHead className="text-3xs font-semibold text-muted-foreground py-2 text-center pr-6">Durum</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {merchantTxns.slice(0, 5).map((txn) => (
                    <TableRow key={txn.transactionId} className="border-border hover:bg-muted/30">
                      <TableCell className="font-semibold pl-6 text-2xs text-foreground py-2">{txn.transactionId}</TableCell>
                      <TableCell className="text-2xs font-semibold text-muted-foreground">
                        <Link href={`/devices/${txn.deviceId}`} className="hover:underline">
                          {txn.deviceId}
                        </Link>
                      </TableCell>
                      <TableCell className="text-2xs font-semibold">{getTxnTypeLabel(txn.transactionType)}</TableCell>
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
