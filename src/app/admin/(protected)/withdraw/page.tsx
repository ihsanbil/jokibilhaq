"use client";

import { useState, useEffect } from "react";
import { formatRupiah } from "@/lib/utils"; // Assuming this exists, otherwise I'll mock it

export default function WithdrawPage() {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankName, setBankName] = useState("BCA");
  const [accountNumber, setAccountNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = () => {
    fetch("/api/admin/withdraw")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
           // If API returns balance directly or nested
           setBalance(data.balance || data.data?.balance || 0); 
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirm("Konfirmasi penarikan dana?")) return;
    
    setIsSubmitting(true);
    try {
        const res = await fetch("/api/admin/withdraw", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                amount: parseInt(withdrawAmount.replace(/\D/g, '')),
                bank_name: bankName,
                account_number: accountNumber
            })
        });
        const data = await res.json();
        if (data.success) {
            alert("Permintaan penarikan berhasil dikirim!");
            setWithdrawAmount("");
            fetchBalance();
        } else {
            alert("Gagal: " + data.error);
        }
    } catch (err) {
        alert("Terjadi kesalahan.");
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Penarikan Dana</h1>
        <p className="text-slate-500 dark:text-slate-400">Withdraw saldo Veripay ke rekening bank.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-primary to-blue-600 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
                <p className="text-blue-100 font-medium mb-1">Saldo Tersedia</p>
                <h2 className="text-4xl font-bold mb-6">
                    {loading ? "Rp ..." : formatRupiah(balance)}
                </h2>
                
                <div className="flex gap-4">
                    <div className="bg-white/10 backdrop-blur rounded-lg p-3 flex-1">
                        <p className="text-xs text-blue-200 mb-1">Total Penarikan</p>
                        <p className="font-semibold">Rp 0</p>
                    </div>
                     <div className="bg-white/10 backdrop-blur rounded-lg p-3 flex-1">
                        <p className="text-xs text-blue-200 mb-1">Pending</p>
                        <p className="font-semibold">Rp 0</p>
                    </div>
                </div>
            </div>
            
             {/* Decorative Circles */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none"></div>
        </div>

        {/* Withdrawal Form */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">logout</span>
                Request Penarikan
            </h3>

            <form onSubmit={handleWithdraw} className="space-y-4">
                <div>
                     <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nominal Penarikan</label>
                     <div className="relative">
                        <span className="absolute left-3 top-2.5 text-slate-400 font-semibold">Rp</span>
                        <input 
                            type="number" 
                            required
                            min="10000"
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                            placeholder="0"
                            value={withdrawAmount}
                            onChange={(e) => setWithdrawAmount(e.target.value)}
                        />
                     </div>
                     <p className="text-xs text-slate-500 mt-1">Minimal penarikan Rp 10.000</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Bank Tujuan</label>
                        <select 
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                        >
                            <option value="BCA">BCA</option>
                            <option value="BRI">BRI</option>
                            <option value="MANDIRI">Mandiri</option>
                            <option value="BNI">BNI</option>
                            <option value="JAGO">Jago</option>
                            <option value="DANA">DANA (E-Wallet)</option>
                            <option value="OVO">OVO (E-Wallet)</option>
                        </select>
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">No. Rekening</label>
                         <input 
                            type="text" 
                            required
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                            placeholder="XXX-XXX-XXX"
                            value={accountNumber}
                            onChange={(e) => setAccountNumber(e.target.value)}
                        />
                    </div>
                </div>

                <div className="pt-4">
                    <button 
                        type="submit" 
                        disabled={isSubmitting || loading}
                        className="w-full btn-primary py-2.5 flex justify-center items-center gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40"
                    >
                        {isSubmitting ? (
                             <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                        ) : (
                             <>
                                <span className="material-symbols-outlined">send_money</span>
                                Ajukan Penarikan
                             </>
                        )}
                    </button>
                    <p className="text-center text-xs text-slate-400 mt-3">
                        Proses penarikan biasanya memakan waktu 1-2 hari kerja.
                    </p>
                </div>
            </form>
        </div>
      </div>
      
      {/* History (Mock or Real) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
               <h3 className="font-bold text-slate-800 dark:text-white">Riwayat Penarikan</h3>
               <button className="text-sm text-primary font-medium hover:underline">Lihat Semua</button>
          </div>
          {/* Mobile View: Cards */}
          <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-700">
             <div className="p-6 text-center text-slate-400 text-sm">Belum ada riwayat penarikan.</div>
          </div>

          {/* Desktop View: Table */}
          <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 uppercase text-xs">
                      <tr>
                          <th className="px-6 py-3">ID</th>
                          <th className="px-6 py-3">Tanggal</th>
                          <th className="px-6 py-3">Bank</th>
                          <th className="px-6 py-3">Jumlah</th>
                          <th className="px-6 py-3">Status</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                      {/* Empty State or Mock Data */}
                      <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                              Belum ada riwayat penarikan.
                          </td>
                      </tr>
                  </tbody>
              </table>
          </div>
      </div>
    </div>
  );
}
