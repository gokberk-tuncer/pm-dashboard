"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import initialDevices from "@/data/devices.json";
import initialTransactions from "@/data/transactions.json";
import initialAlerts from "@/data/alerts.json";

export interface Device {
  deviceId: string;
  serialNumber: string;
  merchantName: string;
  lastSeen: string;
  networkStatus: string;
  batteryLevel: number;
  appVersion: string;
  firmwareVersion: string;
  lastErrorCode: string | null;
  healthStatus: "Healthy" | "Warning" | "Critical";
  todayTransactionCount: number;
  todayTransactionVolume: number;
  transactionSuccessRate: number;
  lastPaymentTime: string | null;
}

export interface Transaction {
  transactionId: string;
  deviceId: string;
  merchantName: string;
  transactionTime: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionType: string;
  status: "Success" | "Failed" | "Pending" | "Reversed";
  responseCode: string;
  responseMessage: string;
  authCode: string | null;
  rrn: string | null;
  maskedPan: string | null;
  installmentCount: number;
}

export interface Alert {
  id: string;
  deviceId?: string | null;
  merchantName?: string | null;
  severity: "Critical" | "Warning" | "Info";
  message: string;
  timestamp: string;
  category: "Telemetry" | "Payment" | "System";
  isRead?: boolean;
}

interface DashboardContextType {
  devices: Device[];
  transactions: Transaction[];
  alerts: Alert[];
  updateDeviceTelemetry: (deviceId: string, fields: Partial<Device>) => void;
  addTransaction: (txn: Omit<Transaction, "transactionId" | "transactionTime">) => void;
  addAlert: (alert: Omit<Alert, "id" | "timestamp" | "isRead">) => void;
  dismissAlert: (alertId: string) => void;
  clearAllAlerts: () => void;
  triggerSimulation: (type: "DISCONNECT" | "BATTERY_DRAIN" | "TXN_SUCCESS" | "TXN_FAIL" | "RESET") => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  // Initialize from static data
  useEffect(() => {
    setDevices(initialDevices as Device[]);
    setTransactions(initialTransactions as Transaction[]);
    setAlerts(initialAlerts.map(a => ({ ...a, isRead: false })) as Alert[]);
  }, []);

  const updateDeviceTelemetry = (deviceId: string, fields: Partial<Device>) => {
    setDevices(prev =>
      prev.map(d => (d.deviceId === deviceId ? { ...d, ...fields } : d))
    );
  };

  const addAlert = (alertData: Omit<Alert, "id" | "timestamp" | "isRead">) => {
    const newAlert: Alert = {
      ...alertData,
      id: `ALT-${Date.now()}`,
      timestamp: new Date().toISOString(),
      isRead: false,
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, isRead: true } : a));
  };

  const clearAllAlerts = () => {
    setAlerts(prev => prev.map(a => ({ ...a, isRead: true })));
  };

  const addTransaction = (txnData: Omit<Transaction, "transactionId" | "transactionTime">) => {
    const txnId = `TXN-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(transactions.length + 1).padStart(6, "0")}`;
    const newTxn: Transaction = {
      ...txnData,
      transactionId: txnId,
      transactionTime: new Date().toISOString(),
    };

    setTransactions(prev => [newTxn, ...prev]);

    // Update the corresponding device metrics
    setDevices(prevDevices =>
      prevDevices.map(device => {
        if (device.deviceId === txnData.deviceId) {
          const totalTxns = device.todayTransactionCount + 1;
          const successfulTxns = device.transactionSuccessRate === 100 
            ? device.todayTransactionCount 
            : Math.round((device.transactionSuccessRate / 100) * device.todayTransactionCount);
          
          const newSuccessfulTxns = txnData.status === "Success" ? successfulTxns + 1 : successfulTxns;
          const newSuccessRate = Number(((newSuccessfulTxns / totalTxns) * 100).toFixed(1));

          return {
            ...device,
            todayTransactionCount: totalTxns,
            todayTransactionVolume: Number((device.todayTransactionVolume + txnData.amount).toFixed(2)),
            transactionSuccessRate: newSuccessRate,
            lastPaymentTime: newTxn.transactionTime,
            lastErrorCode: txnData.status === "Failed" ? txnData.responseCode : device.lastErrorCode,
          };
        }
        return device;
      })
    );
  };

  const triggerSimulation = (type: "DISCONNECT" | "BATTERY_DRAIN" | "TXN_SUCCESS" | "TXN_FAIL" | "RESET") => {
    if (type === "RESET") {
      setDevices(initialDevices as Device[]);
      setTransactions(initialTransactions as Transaction[]);
      setAlerts(initialAlerts.map(a => ({ ...a, isRead: false })) as Alert[]);
      return;
    }

    const onlineDevices = devices.filter(d => d.networkStatus === "Online");
    if (onlineDevices.length === 0 && (type === "DISCONNECT" || type === "BATTERY_DRAIN" || type === "TXN_SUCCESS" || type === "TXN_FAIL")) {
      return;
    }

    // Pick a random online device
    const randomDevice = onlineDevices[Math.floor(Math.random() * onlineDevices.length)];

    switch (type) {
      case "DISCONNECT": {
        updateDeviceTelemetry(randomDevice.deviceId, {
          networkStatus: "Offline",
          healthStatus: "Critical",
          lastErrorCode: "CONNECTION_LOST",
        });
        addAlert({
          deviceId: randomDevice.deviceId,
          merchantName: randomDevice.merchantName,
          severity: "Critical",
          message: `${randomDevice.merchantName} noktasındaki ${randomDevice.deviceId} terminalinin bağlantısı koptu.`,
          category: "Telemetry",
        });
        break;
      }
      case "BATTERY_DRAIN": {
        const currentBattery = randomDevice.batteryLevel;
        const targetBattery = currentBattery > 12 ? 8 : 0;
        const targetHealth = targetBattery === 0 ? "Critical" : "Warning";
        const status = targetBattery === 0 ? "Offline" : randomDevice.networkStatus;

        updateDeviceTelemetry(randomDevice.deviceId, {
          batteryLevel: targetBattery,
          healthStatus: targetHealth,
          networkStatus: status,
          lastErrorCode: targetBattery === 0 ? "BATTERY_DEPLETED" : randomDevice.lastErrorCode,
        });

        addAlert({
          deviceId: randomDevice.deviceId,
          merchantName: randomDevice.merchantName,
          severity: targetBattery === 0 ? "Critical" : "Warning",
          message: `${randomDevice.deviceId} terminalinin bataryası kritik seviyede: %${targetBattery}.`,
          category: "Telemetry",
        });
        break;
      }
      case "TXN_SUCCESS": {
        const amounts = [45.50, 120.00, 349.90, 89.00, 1200.00, 24.00, 750.00];
        const methods = ["Credit Card", "Debit Card", "QR Payment", "NFC / Contactless"];
        const amount = amounts[Math.floor(Math.random() * amounts.length)];
        const method = methods[Math.floor(Math.random() * methods.length)];

        addTransaction({
          deviceId: randomDevice.deviceId,
          merchantName: randomDevice.merchantName,
          amount: amount,
          currency: "TRY",
          paymentMethod: method,
          transactionType: "Sale",
          status: "Success",
          responseCode: "00",
          responseMessage: "Onaylandı",
          authCode: `A${Math.floor(100000 + Math.random() * 900000)}`,
          rrn: `6159${Math.floor(10000000 + Math.random() * 90000000)}`,
          maskedPan: method !== "QR Payment" ? "5400 **** **** " + Math.floor(1000 + Math.random() * 9000) : null,
          installmentCount: amount > 300 && Math.random() > 0.5 ? 3 : 1,
        });
        break;
      }
      case "TXN_FAIL": {
        const amounts = [120.00, 250.00, 89.00, 50.00];
        const methods = ["Credit Card", "Debit Card", "QR Payment", "NFC / Contactless"];
        const errors = [
          { code: "51", msg: "Yetersiz bakiye" },
          { code: "91", msg: "Banka veya switch devre dışı" },
          { code: "05", msg: "İşleme onay verilmedi (Do not honor)" },
          { code: "QR_EXPIRED", msg: "QR kod süresi doldu" },
          { code: "BANK_TIMEOUT", msg: "Banka zaman aşımı (Host Timeout)" },
        ];
        
        const amount = amounts[Math.floor(Math.random() * amounts.length)];
        const method = methods[Math.floor(Math.random() * methods.length)];
        const error = errors[Math.floor(Math.random() * errors.length)];

        addTransaction({
          deviceId: randomDevice.deviceId,
          merchantName: randomDevice.merchantName,
          amount: amount,
          currency: "TRY",
          paymentMethod: method,
          transactionType: "Sale",
          status: "Failed",
          responseCode: error.code,
          responseMessage: error.msg,
          authCode: null,
          rrn: `6159${Math.floor(10000000 + Math.random() * 90000000)}`,
          maskedPan: method !== "QR Payment" ? "4543 **** **** " + Math.floor(1000 + Math.random() * 9000) : null,
          installmentCount: 1,
        });

        // Trigger an alert
        addAlert({
          deviceId: randomDevice.deviceId,
          merchantName: randomDevice.merchantName,
          severity: "Warning",
          message: `${randomDevice.deviceId} terminalinde ödeme başarısız: ${error.msg} (${error.code})`,
          category: "Payment",
        });

        // Check if device success rate drops below 80% to mark it warning
        const deviceObj = devices.find(d => d.deviceId === randomDevice.deviceId);
        if (deviceObj && deviceObj.transactionSuccessRate < 85 && deviceObj.healthStatus === "Healthy") {
          updateDeviceTelemetry(randomDevice.deviceId, {
            healthStatus: "Warning",
          });
          addAlert({
            deviceId: randomDevice.deviceId,
            merchantName: randomDevice.merchantName,
            severity: "Warning",
            message: `${randomDevice.deviceId} terminalinin başarı oranı %85 sınırının altına düştü (Şu an: %${deviceObj.transactionSuccessRate}).`,
            category: "Payment",
          });
        }
        break;
      }
    }
  };

  return (
    <DashboardContext.Provider
      value={{
        devices,
        transactions,
        alerts,
        updateDeviceTelemetry,
        addTransaction,
        addAlert,
        dismissAlert,
        clearAllAlerts,
        triggerSimulation,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}
