"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface OrderInfo {
  orderId: string;
  customerName: string;
  customerWhatsapp: string;
  packageName: string;
  amount: number;
}

export default function SuccessPage() {
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const adminWhatsApp = "6281234567890"; // Ganti dengan nomor admin yang sebenarnya

  useEffect(() => {
    const stored = sessionStorage.getItem("lastOrder");
    if (stored) {
      setOrderInfo(JSON.parse(stored));
    }
  }, []);

  const getWhatsAppLink = () => {
    if (!orderInfo) return `https://wa.me/${adminWhatsApp}`;
    
    const message = encodeURIComponent(
      `Halo Admin Joki Bilhaq! 👋\n\n` +
      `Saya sudah melakukan pembayaran untuk pesanan:\n\n` +
      `📋 Order ID: ${orderInfo.orderId}\n` +
      `📦 Paket: ${orderInfo.packageName}\n` +
      `💰 Jumlah: Rp ${orderInfo.amount.toLocaleString("id-ID")}\n` +
      `👤 Nama: ${orderInfo.customerName}\n\n` +
      `Mohon konfirmasi pembayaran saya. Terima kasih! 🙏`
    );
    
    return `https://wa.me/${adminWhatsApp}?text=${message}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background-light to-secondary/5 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        {/* Success Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-700 p-8 text-center">
          {/* Success Icon */}
          <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
            <span className="material-symbols-outlined text-white text-[40px]">check_circle</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Pesanan Berhasil Dibuat! 🎉
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Terima kasih telah mempercayai kami. Pesanan Anda sedang diproses.
          </p>

          {/* Order Details */}
          {orderInfo && (
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 mb-6 text-left">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">receipt</span>
                Detail Pesanan
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Order ID</span>
                  <span className="font-mono font-medium text-slate-900 dark:text-white">{orderInfo.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Paket</span>
                  <span className="font-medium text-slate-900 dark:text-white">{orderInfo.packageName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Bayar</span>
                  <span className="font-bold text-primary">Rp {orderInfo.amount.toLocaleString("id-ID")}</span>
                </div>
              </div>
            </div>
          )}

          {/* Next Steps */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 mb-6 text-left">
            <h3 className="font-semibold text-blue-700 dark:text-blue-400 mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">info</span>
              Langkah Selanjutnya
            </h3>
            <ol className="text-sm text-blue-600 dark:text-blue-300 space-y-1 list-decimal list-inside">
              <li>Hubungi kami via WhatsApp untuk konfirmasi</li>
              <li>Tim kami akan memproses pesanan Anda</li>
              <li>Anda akan dihubungi untuk detail pekerjaan</li>
            </ol>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <a
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-500/30"
            >
              <span className="material-symbols-outlined text-[20px]">chat</span>
              Konfirmasi via WhatsApp
            </a>
            <Link
              href="/dashboard"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-semibold rounded-xl transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">dashboard</span>
              Lihat Dashboard
            </Link>
            <Link
              href="/"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 text-slate-600 dark:text-slate-400 hover:text-primary font-medium transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">home</span>
              Kembali ke Beranda
            </Link>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-500 mt-6">
          Butuh bantuan? Hubungi kami di{" "}
          <a href={`https://wa.me/${adminWhatsApp}`} className="text-primary hover:underline">
            WhatsApp
          </a>
        </p>
      </div>
    </div>
  );
}
