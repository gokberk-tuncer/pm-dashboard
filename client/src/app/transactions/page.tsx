"use client";

import { useState } from "react";
import { useDashboard, Transaction } from "@/context/dashboard-context";
import { 
  Search, 
  ChevronRight, 
  SlidersHorizontal,
  X,
  CreditCard,
  Building,
  Cpu,
  Coins,
  ShieldCheck,
  ChevronLeft,
  ChevronDown,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw
} from "lucide-react";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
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
import TransactionDetailDialog from "@/components/features/transaction-detail-dialog";
import Link from "next/link";
import { cn } from "@/lib/utils";

type SortField = "transactionTime" | "amount";
type SortOrder = "asc" | "desc";

export default function TransactionsPage() {
  const { transactions } = useDashboard();

  // Search and Filter state
  const [merchantSearch, setMerchantSearch] = useState("");
  const [deviceIdSearch, setDeviceIdSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [responseCodeSearch, setResponseCodeSearch] = useState("");
  
  // Quick failed filter toggle
  const [onlyFailed, setOnlyFailed] = useState(false);

  // Sorting state
  const [sortField, setSortField] = useState<SortField>("transactionTime");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selected transaction for details dialog
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleResetFilters = () => {
    setMerchantSearch("");
    setDeviceIdSearch("");
    setStatusFilter("all");
    setTypeFilter("all");
    setMethodFilter("all");
    setMinAmount("");
    setMaxAmount("");
    setResponseCodeSearch("");
    setOnlyFailed(false);
    setCurrentPage(1);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
    setCurrentPage(1);
  };

  // Filter application
  const filteredTransactions = transactions.filter(t => {
    const matchesMerchant = t.merchantName.toLowerCase().includes(merchantSearch.toLowerCase());
    const matchesDevice = t.deviceId.toLowerCase().includes(deviceIdSearch.toLowerCase());
    
    // Status dropdown or quick toggle
    const matchesStatus = onlyFailed 
      ? t.status === "Failed" 
      : statusFilter === "all" || t.status === statusFilter;
      
    const matchesType = typeFilter === "all" || t.transactionType === typeFilter;
    const matchesMethod = methodFilter === "all" || t.paymentMethod === methodFilter;
    
    const min = minAmount ? parseFloat(minAmount) : -Infinity;
    const max = maxAmount ? parseFloat(maxAmount) : Infinity;
    const matchesAmount = t.amount >= min && t.amount <= max;
    
    const matchesResponseCode = !responseCodeSearch || 
      (t.responseCode && t.responseCode.toLowerCase().includes(responseCodeSearch.toLowerCase()));

    return matchesMerchant && matchesDevice && matchesStatus && matchesType && matchesMethod && matchesAmount && matchesResponseCode;
  });

  // Sort application
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === "transactionTime") {
      const aTime = new Date(aVal as string).getTime();
      const bTime = new Date(bVal as string).getTime();
      return sortOrder === "asc" ? aTime - bTime : bTime - aTime;
    } else {
      return sortOrder === "asc" 
        ? (aVal as number) - (bVal as number) 
        : (bVal as number) - (aVal as number);
    }
  });

  // Pagination calculation
  const totalItems = sortedTransactions.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedTransactions.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Success":
        return <CheckCircle2 className="h-4 w-4 text-success shrink-0" />;
      case "Failed":
        return <XCircle className="h-4 w-4 text-danger shrink-0" />;
      case "Reversed":
        return <RefreshCw className="h-4 w-4 text-warning shrink-0" />;
      default:
        return <Clock className="h-4 w-4 text-info shrink-0" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Success":
        return "text-success bg-success/10 border-success/20";
      case "Failed":
        return "text-danger bg-danger/10 border-danger/20";
      case "Reversed":
        return "text-warning bg-warning/10 border-warning/20";
      default:
        return "text-info bg-info/10 border-info/20";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Success":
        return "Başarılı";
      case "Failed":
        return "Başarısız";
      case "Reversed":
        return "Ters Kayıt";
      case "Pending":
        return "Beklemede";
      default:
        return status;
    }
  };

  const getTxnTypeLabel = (type: string) => {
    switch (type) {
      case "Sale":
        return "Satış";
      case "Refund":
        return "İade";
      case "Void":
        return "İptal";
      case "Reversal":
        return "Ters Kayıt";
      case "PreAuth":
        return "Ön Otorizasyon";
      default:
        return type;
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case "Credit Card":
        return "Kredi Kartı";
      case "Debit Card":
        return "Banka Kartı";
      case "QR Payment":
        return "QR Ödeme";
      case "NFC / Contactless":
        return "NFC / Temassız";
      default:
        return method;
    }
  };

  const openDetails = (txn: Transaction) => {
    setSelectedTxn(txn);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Ödeme İşlemleri</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Mutabakat kayıt tablosu ve üye işyeri geçidi işlem günlükleri.
        </p>
      </div>

      {/* Advanced Filters */}
      <Card className="bg-card/45 backdrop-blur-sm border-border">
        <CardContent className="p-4 space-y-3">
          
          {/* Main search line */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            
            {/* Merchant search */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Üye İşyeri Adı</label>
              <Input
                placeholder="Üye işyerine göre filtrele..."
                value={merchantSearch}
                onChange={e => { setMerchantSearch(e.target.value); setCurrentPage(1); }}
                className="border-border bg-card/50 text-sm"
              />
            </div>

            {/* Device search */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">POS Cihaz Kimliği</label>
              <Input
                placeholder="Cihaz kimliğine göre filtrele..."
                value={deviceIdSearch}
                onChange={e => { setDeviceIdSearch(e.target.value); setCurrentPage(1); }}
                className="border-border bg-card/50 text-sm"
              />
            </div>

            {/* Status Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Mutabakat Durumu</label>
              <Select value={statusFilter} onValueChange={val => { setStatusFilter(val || "all"); setCurrentPage(1); }} disabled={onlyFailed}>
                <SelectTrigger className="border-border bg-card/50 text-sm w-full">
                  <SelectValue placeholder="Durum" />
                </SelectTrigger>
                <SelectContent className="text-sm">
                  <SelectItem value="all">Durum</SelectItem>
                  <SelectItem value="Success">Başarılı</SelectItem>
                  <SelectItem value="Failed">Başarısız</SelectItem>
                  <SelectItem value="Reversed">Ters Kayıt</SelectItem>
                  <SelectItem value="Pending">Beklemede</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Type Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">İşlem Tipi</label>
              <Select value={typeFilter} onValueChange={val => { setTypeFilter(val || "all"); setCurrentPage(1); }}>
                <SelectTrigger className="border-border bg-card/50 text-sm w-full">
                  <SelectValue placeholder="İşlem Tipi" />
                </SelectTrigger>
                <SelectContent className="text-sm">
                  <SelectItem value="all">İşlem Tipi</SelectItem>
                  <SelectItem value="Sale">Satış</SelectItem>
                  <SelectItem value="Refund">İade</SelectItem>
                  <SelectItem value="Void">İptal</SelectItem>
                  <SelectItem value="Reversal">Ters Kayıt</SelectItem>
                  <SelectItem value="PreAuth">Ön Otorizasyon</SelectItem>
                </SelectContent>
              </Select>
            </div>

          </div>

          {/* Secondary filter line */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            
            {/* Payment method selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Ödeme Yöntemi</label>
              <Select value={methodFilter} onValueChange={val => { setMethodFilter(val || "all"); setCurrentPage(1); }}>
                <SelectTrigger className="border-border bg-card/50 text-sm w-full">
                  <SelectValue placeholder="Ödeme Yöntemi" />
                </SelectTrigger>
                <SelectContent className="text-sm">
                  <SelectItem value="all">Ödeme Yöntemi</SelectItem>
                  <SelectItem value="Credit Card">Kredi Kartı</SelectItem>
                  <SelectItem value="Debit Card">Banka Kartı</SelectItem>
                  <SelectItem value="QR Payment">QR Ödeme</SelectItem>
                  <SelectItem value="NFC / Contactless">NFC / Temassız</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Amount range */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Tutar Aralığı (TRY)</label>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Min"
                  type="number"
                  value={minAmount}
                  onChange={e => { setMinAmount(e.target.value); setCurrentPage(1); }}
                  className="border-border bg-card/50 text-sm"
                />
                <span className="text-muted-foreground text-sm shrink-0">–</span>
                <Input
                  placeholder="Maks"
                  type="number"
                  value={maxAmount}
                  onChange={e => { setMaxAmount(e.target.value); setCurrentPage(1); }}
                  className="border-border bg-card/50 text-sm"
                />
              </div>
            </div>

            {/* Response Code search */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Yanıt Kodu</label>
              <Input
                placeholder="Örn. 00, 51, QR_EXPIRED..."
                value={responseCodeSearch}
                onChange={e => { setResponseCodeSearch(e.target.value); setCurrentPage(1); }}
                className="border-border bg-card/50 text-sm"
              />
            </div>

            {/* Toggle / Reset Buttons */}
            <div className="flex items-start gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setOnlyFailed(prev => !prev); setCurrentPage(1); }}
                className={cn(
                  "h-9 flex-1 text-sm font-medium border-dashed border-border transition-all",
                  onlyFailed 
                    ? "bg-danger/10 text-danger border-danger/30 hover:bg-danger/20" 
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                Yalnızca Başarısızlar
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleResetFilters}
                className="h-9 text-sm px-3 text-muted-foreground hover:text-foreground border border-dashed border-border hover:bg-muted"
              >
                Temizle
              </Button>
            </div>

          </div>

        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card className="bg-card/45 backdrop-blur-sm border-border overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="border-border">
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 pl-6">İşlem Kimliği</TableHead>
              <TableHead 
                className="text-3xs font-semibold text-muted-foreground py-3 cursor-pointer select-none group"
                onClick={() => handleSort("transactionTime")}
              >
                <div className="flex items-center gap-1">
                  <span>Mutabakat Zamanı</span>
                  <ArrowUpDown className="h-3 w-3 text-muted-foreground/50 group-hover:text-muted-foreground" />
                </div>
              </TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3">Üye İşyeri</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3">Cihaz</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3">Tip</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3">Yöntem</TableHead>
              <TableHead 
                className="text-3xs font-semibold text-muted-foreground py-3 text-right cursor-pointer select-none group"
                onClick={() => handleSort("amount")}
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Tutar</span>
                  <ArrowUpDown className="h-3 w-3 text-muted-foreground/50 group-hover:text-muted-foreground" />
                </div>
              </TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 text-center">Durum</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 text-center">Yanıt Kodu</TableHead>
              <TableHead className="text-3xs font-semibold text-muted-foreground py-3 pr-6">RRN</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentItems.length === 0 ? (
              <TableRow className="border-border">
                <TableCell colSpan={10} className="text-center py-12 text-muted-foreground text-xs font-semibold">
                  Seçilen filtreleme kriterlerine uygun işlem bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              currentItems.map((txn) => (
                <TableRow 
                  key={txn.transactionId}
                  onClick={() => openDetails(txn)}
                  className="hover:bg-muted/40 border-border group cursor-pointer transition-colors"
                >
                  <TableCell className="font-semibold pl-6 text-xs text-foreground py-3.5">
                    {txn.transactionId}
                  </TableCell>
                  <TableCell className="text-2xs font-semibold text-muted-foreground">
                    {new Date(txn.transactionTime).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs font-semibold text-foreground" onClick={(e) => e.stopPropagation()}>
                    <Link href={`/merchants/${encodeURIComponent(txn.merchantName)}`} className="hover:underline hover:text-primary">
                      {txn.merchantName}
                    </Link>
                  </TableCell>
                  <TableCell className="text-2xs font-semibold text-muted-foreground">
                    {txn.deviceId}
                  </TableCell>
                  <TableCell className="text-xs">
                    <Badge variant="outline" className="px-1.5 py-0 text-3xs font-semibold bg-muted/30 border-border text-foreground">
                      {getTxnTypeLabel(txn.transactionType)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs font-medium text-muted-foreground">
                    {getPaymentMethodLabel(txn.paymentMethod)}
                  </TableCell>
                  <TableCell className="text-right text-xs font-semibold text-foreground">
                    ₺{txn.amount.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={cn(
                       "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-3xs font-medium border",
                      getStatusColor(txn.status)
                    )}>
                      {getStatusIcon(txn.status)}
                      <span>{getStatusLabel(txn.status)}</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-center text-xs font-semibold text-foreground">
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "font-mono text-3xs px-1.5 py-0", 
                        txn.responseCode === "00" 
                          ? "border-success/30 text-success bg-success/5" 
                          : "border-danger/30 text-danger bg-danger/5"
                      )}
                    >
                      {txn.responseCode || "00"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-2xs font-mono text-muted-foreground pr-6 truncate max-w-[100px]">
                    {txn.rrn || "N/A"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border flex items-center justify-between bg-card/20 text-xs">
            <span className="font-medium text-muted-foreground">
              Toplam <span className="text-foreground font-semibold">{totalItems}</span> işlemden <span className="text-foreground font-semibold">{indexOfFirstItem + 1}</span> - <span className="text-foreground font-semibold">{Math.min(indexOfLastItem, totalItems)}</span> arası gösteriliyor
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="h-8 w-8 p-0 border-border"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="font-semibold text-foreground mx-2">
                Sayfa {currentPage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="h-8 w-8 p-0 border-border"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Transaction Details Dialog */}
      <TransactionDetailDialog 
        transaction={selectedTxn}
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </div>
  );
}
