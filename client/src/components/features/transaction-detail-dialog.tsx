"use client";

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RefreshCw,
  CreditCard,
  Building,
  Cpu,
  Hash,
  Coins,
  Calendar,
  Layers,
  FileText
} from "lucide-react";
import { Transaction } from "@/context/dashboard-context";

interface TransactionDetailDialogProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TransactionDetailDialog({
  transaction,
  isOpen,
  onOpenChange
}: TransactionDetailDialogProps) {
  if (!transaction) return null;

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Success":
        return (
          <Badge className="bg-success/15 text-success border-success/30 hover:bg-success/20 font-semibold gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> Başarılı
          </Badge>
        );
      case "Failed":
        return (
          <Badge className="bg-danger/15 text-danger border-danger/30 hover:bg-danger/20 font-semibold gap-1">
            <XCircle className="h-3.5 w-3.5" /> Başarısız
          </Badge>
        );
      case "Reversed":
        return (
          <Badge className="bg-warning/15 text-warning border-warning/30 hover:bg-warning/20 font-semibold gap-1">
            <RefreshCw className="h-3.5 w-3.5" /> Ters Kayıt
          </Badge>
        );
      default:
        return (
          <Badge className="bg-info/15 text-info border-info/30 hover:bg-info/20 font-semibold gap-1">
            <Clock className="h-3.5 w-3.5" /> Beklemede
          </Badge>
        );
    }
  };

  const getDetailsGrid = () => {
    const details = [
      { label: "Üye İşyeri Konumu", value: transaction.merchantName, icon: Building },
      { label: "POS Terminal Kimliği", value: transaction.deviceId, icon: Cpu },
      { label: "İşlem Zamanı", value: new Date(transaction.transactionTime).toLocaleString("tr-TR"), icon: Calendar },
      { label: "Ödeme Tipi", value: getTxnTypeLabel(transaction.transactionType), icon: Layers },
      { label: "Mutabakat Tutarı", value: `₺${transaction.amount.toFixed(2)}`, icon: Coins },
      { label: "Ödeme Yöntemi", value: getPaymentMethodLabel(transaction.paymentMethod), icon: CreditCard },
      { label: "Referans Numarası (RRN)", value: transaction.rrn || "Bulunmuyor", icon: Hash },
      { label: "Otorizasyon Kodu", value: transaction.authCode || "Bulunmuyor", icon: ShieldCheckIcon },
      { label: "Kart Numarası (Maskeli)", value: transaction.maskedPan || "Temassız / QR Ödeme", icon: CreditCard },
      { label: "Taksit Sayısı", value: transaction.installmentCount > 1 ? `${transaction.installmentCount} Taksit` : "Tek Çekim", icon: Hash },
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {details.map((d, idx) => {
          const Icon = d.icon;
          return (
            <div key={idx} className="bg-muted/30 border border-border/50 rounded-lg p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-3xs font-semibold tracking-wide text-muted-foreground">
                <Icon className="h-3.5 w-3.5" />
                <span>{d.label}</span>
              </div>
              <p className="text-xs font-semibold text-foreground truncate">{d.value}</p>
            </div>
          );
        })}
      </div>
    );
  };

  function ShieldCheckIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl min-w-[50vw] bg-card border-border shadow-2xl backdrop-blur-md">
        <DialogHeader>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <DialogTitle className="text-base font-semibold tracking-tight">
                Ödeme Mutabakatı: {transaction.transactionId}
              </DialogTitle>
              <DialogDescription className="text-2xs">
                Detaylı otorizasyon işlem parametreleri ve durum değerleri.
              </DialogDescription>
            </div>
            <div>{getStatusBadge(transaction.status)}</div>
          </div>
        </DialogHeader>

        {/* Display response parameters if failed */}
        {transaction.status === "Failed" && (
          <div className="bg-danger/10 border border-danger/20 rounded-lg p-4 flex gap-3 text-xs text-danger">
            <XCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Otorizasyon Kurumu İşlemi Reddetti</p>
              <p className="font-medium">
                Otorizasyon Yanıt Kodu: <span className="font-semibold underline">{transaction.responseCode}</span> - {transaction.responseMessage}
              </p>
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="space-y-6 my-2">
          {getDetailsGrid()}

          {/* JSON Payload representation */}
          <div className="space-y-2">
            <div className="flex items-center gap-1 text-3xs font-semibold tracking-wide text-muted-foreground">
              <FileText className="h-3.5 w-3.5" />
              <span>Ham Teşhis Verisi</span>
            </div>
            <pre className="bg-slate-950 border border-slate-900 rounded-lg p-3 text-[10px] font-mono text-emerald-400 overflow-x-auto max-h-40 select-all">
              {JSON.stringify(transaction, null, 2)}
            </pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
