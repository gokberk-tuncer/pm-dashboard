"use client";

import { useState } from "react";
import { useDashboard } from "@/context/dashboard-context";
import { 
  Search, 
  Battery, 
  Wifi, 
  Cpu, 
  ChevronRight, 
  SlidersHorizontal,
  X,
  AlertTriangle,
  FileSpreadsheet,
  AlertCircle
} from "lucide-react";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function DevicesPage() {
  const { devices } = useDashboard();
  
  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [healthFilter, setHealthFilter] = useState<string>("all");
  const [networkFilter, setNetworkFilter] = useState<string>("all");
  const [appVersionFilter, setAppVersionFilter] = useState<string>("all");
  
  // Quick Filter Flags
  const [lowSuccessFilter, setLowSuccessFilter] = useState(false);
  const [noTxnFilter, setNoTxnFilter] = useState(false);
  const [errorFilter, setErrorFilter] = useState(false);

  // Extract unique app versions for filter dropdown
  const appVersions = Array.from(new Set(devices.map(d => d.appVersion)));

  const handleResetFilters = () => {
    setSearchTerm("");
    setHealthFilter("all");
    setNetworkFilter("all");
    setAppVersionFilter("all");
    setLowSuccessFilter(false);
    setNoTxnFilter(false);
    setErrorFilter(false);
  };

  // Filter application logic
  const filteredDevices = devices.filter(device => {
    // 1. Text Search (Matches Device ID or Merchant Name)
    const matchesSearch = 
      device.deviceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.merchantName.toLowerCase().includes(searchTerm.toLowerCase());

    // 2. Health status dropdown filter
    const matchesHealth = healthFilter === "all" || device.healthStatus === healthFilter;

    // 3. Network status dropdown filter
    const matchesNetwork = networkFilter === "all" || device.networkStatus === networkFilter;

    // 4. App version dropdown filter
    const matchesApp = appVersionFilter === "all" || device.appVersion === appVersionFilter;

    // 5. Quick filter: Low Success Rate (< 90% success rate)
    const matchesLowSuccess = !lowSuccessFilter || device.transactionSuccessRate < 90;

    // 6. Quick filter: No Transactions today (count === 0)
    const matchesNoTxn = !noTxnFilter || device.todayTransactionCount === 0;

    // 7. Quick filter: Has error codes (lastErrorCode is not null)
    const matchesErrors = !errorFilter || device.lastErrorCode !== null;

    return matchesSearch && matchesHealth && matchesNetwork && matchesApp && matchesLowSuccess && matchesNoTxn && matchesErrors;
  });

  const getHealthBadge = (status: string) => {
    switch (status) {
      case "Healthy":
        return <Badge className="bg-success/15 text-success border-success/30 hover:bg-success/20 font-semibold">Sağlıklı</Badge>;
      case "Warning":
        return <Badge className="bg-warning/15 text-warning border-warning/30 hover:bg-warning/20 font-semibold">Uyarı</Badge>;
      default:
        return <Badge className="bg-danger/15 text-danger border-danger/30 hover:bg-danger/20 font-semibold animate-pulse">Kritik</Badge>;
    }
  };

  const getNetworkBadge = (status: string) => {
    switch (status) {
      case "Online":
        return <span className="flex items-center gap-1.5 font-semibold text-success text-2xs"><Wifi className="h-3.5 w-3.5" /> Çevrimiçi</span>;
      case "Weak Signal":
        return <span className="flex items-center gap-1.5 font-semibold text-warning text-2xs"><Wifi className="h-3.5 w-3.5" /> Zayıf Sinyal</span>;
      default:
        return <span className="flex items-center gap-1.5 font-semibold text-danger text-2xs"><Wifi className="h-3.5 w-3.5" /> Çevrimdışı</span>;
    }
  };

  const getBatteryIconColor = (level: number) => {
    if (level > 50) return "text-success fill-success/20";
    if (level > 20) return "text-warning fill-warning/20";
    return "text-danger fill-danger/20 animate-pulse";
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cihaz Listesi</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Üye işyeri konumlarında kurulu POS terminallerini izleyin ve yönetin.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-9 px-3 border-border hover:bg-muted text-xs gap-1.5">
            <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
            <span>CSV Dışa Aktar</span>
          </Button>
        </div>
      </div>

      {/* Filter Options */}
      <Card className="bg-card/45 backdrop-blur-sm border-border">
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3 items-start">
            
            {/* Search Input */}
            <div className="flex-1 w-full space-y-1.5">
              <label htmlFor="search" className="text-xs font-medium text-muted-foreground">Terminal Ara</label>
              <Input
                id="search"
                placeholder="Cihaz Kimliği veya Üye İşyeri Adına göre ara..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="border-border bg-card/50 text-sm"
              />
            </div>

            {/* Health Filter */}
            <div className="w-full lg:w-44 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Sağlık Durumu</label>
              <Select value={healthFilter} onValueChange={(val) => setHealthFilter(val || "all")}>
                <SelectTrigger className="border-border bg-card/50 text-sm w-full">
                  <SelectValue placeholder="Sağlık Durumu" />
                </SelectTrigger>
                <SelectContent className="text-sm">
                  <SelectItem value="all">Sağlık Durumu</SelectItem>
                  <SelectItem value="Healthy">Sağlıklı</SelectItem>
                  <SelectItem value="Warning">Uyarı</SelectItem>
                  <SelectItem value="Critical">Kritik</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Network Filter */}
            <div className="w-full lg:w-44 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Ağ Durumu</label>
              <Select value={networkFilter} onValueChange={(val) => setNetworkFilter(val || "all")}>
                <SelectTrigger className="border-border bg-card/50 text-sm w-full">
                  <SelectValue placeholder="Ağ Durumu" />
                </SelectTrigger>
                <SelectContent className="text-sm">
                  <SelectItem value="all">Ağ Durumu</SelectItem>
                  <SelectItem value="Online">Çevrimiçi</SelectItem>
                  <SelectItem value="Weak Signal">Zayıf Sinyal</SelectItem>
                  <SelectItem value="Offline">Çevrimdışı</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* App version Filter */}
            <div className="w-full lg:w-40 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Uygulama Sürümü</label>
              <Select value={appVersionFilter} onValueChange={(val) => setAppVersionFilter(val || "all")}>
                <SelectTrigger className="border-border bg-card/50 text-sm w-full">
                  <SelectValue placeholder="Sürüm" />
                </SelectTrigger>
                <SelectContent className="text-sm">
                  <SelectItem value="all">Sürüm</SelectItem>
                  {appVersions.map(v => (
                    <SelectItem key={v} value={v}>v{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Reset Button */}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleResetFilters}
              className="h-9 w-full lg:w-auto text-sm px-4 text-muted-foreground hover:text-foreground border border-border border-dashed hover:bg-muted shrink-0"
            >
              Filtreleri Temizle
            </Button>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/40">
            <span className="text-xs font-medium text-muted-foreground">Hızlı Filtreler:</span>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLowSuccessFilter(prev => !prev)}
              className={cn(
                "h-7 px-3 rounded-md text-xs font-medium gap-1.5 transition-all",
                lowSuccessFilter 
                  ? "bg-danger/10 text-danger border-danger/30 hover:bg-danger/20" 
                  : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <AlertTriangle className="h-3 w-3" />
              <span>Düşük Başarı Oranı (&lt;%90)</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setNoTxnFilter(prev => !prev)}
              className={cn(
                "h-7 px-3 rounded-md text-xs font-medium gap-1.5 transition-all",
                noTxnFilter 
                  ? "bg-warning/10 text-warning border-warning/30 hover:bg-warning/20" 
                  : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <AlertCircle className="h-3 w-3" />
              <span>Bugün İşlem Yok</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setErrorFilter(prev => !prev)}
              className={cn(
                "h-7 px-3 rounded-md text-xs font-medium gap-1.5 transition-all",
                errorFilter 
                  ? "bg-danger/10 text-danger border-danger/30 hover:bg-danger/20" 
                  : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <AlertCircle className="h-3 w-3" />
              <span>Aktif Hata Kodu</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Terminals Table */}
      <Card className="bg-card/45 backdrop-blur-sm border-border overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="border-border">
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 pl-6">Cihaz Kimliği</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3">Üye İşyeri</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3">Ağ</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3">Pil</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3">Uygulama Sürümü</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 text-right">Bugün İşlem</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 text-right">Bugün Hacim</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 text-right">Başarı Oranı</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 text-center">Sağlık</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 text-right pr-6"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDevices.length === 0 ? (
              <TableRow className="border-border">
                <TableCell colSpan={10} className="text-center py-12 text-muted-foreground text-xs font-medium">
                  Seçilen filtreleme kriterlerine uygun terminal bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              filteredDevices.map((device) => (
                <TableRow 
                  key={device.deviceId}
                  className="hover:bg-muted/40 border-border group cursor-pointer transition-colors"
                >
                  <TableCell className="font-semibold pl-6 text-xs text-foreground py-3.5">
                    <Link href={`/devices/${device.deviceId}`} className="block">
                      {device.deviceId}
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs font-semibold text-muted-foreground">
                    <Link href={`/merchants/${encodeURIComponent(device.merchantName)}`} className="hover:underline hover:text-primary font-semibold">
                      {device.merchantName}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link href={`/devices/${device.deviceId}`} className="block">
                      {getNetworkBadge(device.networkStatus)}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link href={`/devices/${device.deviceId}`} className="block">
                      <div className="flex items-center gap-1.5 text-2xs font-semibold text-foreground">
                        <Battery className={cn("h-4 w-4 shrink-0", getBatteryIconColor(device.batteryLevel))} />
                        <span>{device.batteryLevel}%</span>
                      </div>
                    </Link>
                  </TableCell>
                  <TableCell className="text-2xs font-mono text-muted-foreground">
                    <Link href={`/devices/${device.deviceId}`} className="block">
                      v{device.appVersion}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold text-foreground">
                    <Link href={`/devices/${device.deviceId}`} className="block">
                      {device.todayTransactionCount}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold text-foreground">
                    <Link href={`/devices/${device.deviceId}`} className="block">
                      ₺{device.todayTransactionVolume.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/devices/${device.deviceId}`} className="block">
                      <div className="flex justify-end items-center gap-2">
                        <span className={cn(
                          "text-xs font-semibold",
                          device.transactionSuccessRate >= 95 ? "text-success" : device.transactionSuccessRate >= 85 ? "text-warning" : "text-danger"
                        )}>
                          %{device.transactionSuccessRate}
                        </span>
                      </div>
                    </Link>
                  </TableCell>
                  <TableCell className="text-center">
                    <Link href={`/devices/${device.deviceId}`} className="block">
                      {getHealthBadge(device.healthStatus)}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Link href={`/devices/${device.deviceId}`} className="text-muted-foreground group-hover:text-foreground transition-colors">
                      <ChevronRight className="h-4 w-4 ml-auto group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
