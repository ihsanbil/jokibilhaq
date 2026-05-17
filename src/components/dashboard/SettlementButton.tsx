"use client";

import { useState } from "react";
import axios from "axios";

interface SettlementButtonProps {
  orderId: string;
  amount: number;
}

export default function SettlementButton({ orderId, amount }: SettlementButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleSettlement = async () => {
    setLoading(true);
    try {
      const response = await axios.post("/api/payment/settlement", {
        orderId: orderId,
      });

      if (response.data.success && response.data.paymentUrl) {
        window.location.href = response.data.paymentUrl;
      }
    } catch (error: any) {
      alert("Gagal memproses pelunasan: " + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSettlement}
      disabled={loading}
      className="btn-primary w-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition-all"
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
      ) : (
        <span className="material-symbols-outlined text-[18px]">verified</span>
      )}
      Bayar Pelunasan (Rp {amount.toLocaleString("id-ID")})
    </button>
  );
}
