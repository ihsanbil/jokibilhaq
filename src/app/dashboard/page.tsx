import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { PaymentStatus, WorkStatus } from "@prisma/client";

async function getUserSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("user_token")?.value;
  
  if (!token) return null;
  
  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString());
    return payload; 
  } catch {
    return null;
  }
}

import SettlementButton from "@/components/dashboard/SettlementButton";

// ... existing imports ... (we rely on file context, but imports are at top. I will use a larger block to ensure imports are added)

export default async function UserDashboardPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const orders = await prisma.transaction.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
    include: { package: true },
  });

  // Calculate Progress based on PaymentStatus AND WorkStatus
  const getProgress = (order: typeof orders[0]) => {
    // 1. Payment Pending (Initial or Settlement)
    if (order.status === "PENDING") {
        if (order.paidAmount > 0) {
             return { percent: 90, label: "Menunggu Pelunasan", color: "bg-emerald-500", text: "text-emerald-600", bg: "bg-emerald-50" };
        }
        return { percent: 20, label: "Menunggu Pembayaran", color: "bg-amber-500", text: "text-amber-600", bg: "bg-amber-50" };
    }
    // 2. Payment Failed/Expired
    if (order.status === "FAILED" || order.status === "EXPIRED") {
        return { percent: 100, label: "Dibatalkan", color: "bg-red-500", text: "text-red-600", bg: "bg-red-50" };
    }

    // 3. Paid -> Check Work Status
    if (order.status === "PAID") {
        switch (order.workStatus) {
            case "QUEUED":
                return { percent: 40, label: "Dalam Antrian", color: "bg-blue-400", text: "text-blue-600", bg: "bg-blue-50" };
            case "IN_PROGRESS":
                return { percent: 60, label: "Sedang Dikerjakan", color: "bg-blue-600", text: "text-blue-700", bg: "bg-blue-100" };
            case "REVISION":
                return { percent: 80, label: "Revisi", color: "bg-orange-500", text: "text-orange-600", bg: "bg-orange-50" };
            case "COMPLETED":
                // Check if fully paid
                if (order.paidAmount < order.totalAmount) {
                     return { percent: 95, label: "Pekerjaan Selesai - Cek Demo", color: "bg-emerald-500", text: "text-emerald-600", bg: "bg-emerald-50" };
                }
                return { percent: 100, label: "Selesai & Lunas", color: "bg-emerald-600", text: "text-emerald-700", bg: "bg-emerald-100" };
            default:
                return { percent: 50, label: "Memproses", color: "bg-blue-500", text: "text-blue-600", bg: "bg-blue-50" };
        }
    }
    
    return { percent: 0, label: "Unknown", color: "bg-slate-500", text: "text-slate-600", bg: "bg-slate-50" };
  };

  // Active = Pending Payment OR (Paid AND Not Completed or Not Fully Paid)
  const activeOrders = orders.filter(o => 
    o.status === "PENDING" || 
    (o.status === "PAID" && (o.workStatus !== "COMPLETED" || o.paidAmount < o.totalAmount))
  );

  const completedOrders = orders.filter(o => 
    o.workStatus === "COMPLETED" && o.paidAmount >= o.totalAmount
  );

  const totalSpent = orders
    .filter(o => o.status === "PAID")
    .reduce((acc, curr) => acc + curr.paidAmount, 0);

  return (
    <main className="p-6 md:p-8 space-y-8 animate-in fade-in duration-500">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
                Dashboard Pembelajaran
            </h1>
            <p className="text-slate-500 mt-1">
                Pantau perkembangan tugas dan proyek akademikmu di sini.
            </p>
        </div>
        <Link href="/checkout" className="btn-primary px-6 py-3 rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2 hover:scale-105 transition-transform">
            <span className="material-symbols-outlined">add_circle</span>
            Request Tugas Baru
        </Link>
      </div>

      {/* Progress Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl shadow-purple-200 dark:shadow-none relative overflow-hidden group">
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                        <span className="material-symbols-outlined">school</span>
                    </div>
                </div>
                <h3 className="text-purple-100 text-sm font-medium">Tugas Aktif</h3>
                <p className="text-3xl font-bold mt-1">{activeOrders.length}</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                <span className="material-symbols-outlined text-[120px]">history_edu</span>
            </div>
         </div>

         <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-6 text-white shadow-xl shadow-blue-200 dark:shadow-none relative overflow-hidden group">
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                     <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                        <span className="material-symbols-outlined">trending_up</span>
                    </div>
                </div>
                <h3 className="text-blue-100 text-sm font-medium">Total Selesai</h3>
                <p className="text-3xl font-bold mt-1">{completedOrders.length}</p>
            </div>
             <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                <span className="material-symbols-outlined text-[120px]">check_circle</span>
            </div>
         </div>

         <div className="bg-gradient-to-br from-pink-500 to-rose-500 rounded-2xl p-6 text-white shadow-xl shadow-pink-200 dark:shadow-none relative overflow-hidden group">
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                     <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                        <span className="material-symbols-outlined">account_balance_wallet</span>
                    </div>
                </div>
                <h3 className="text-pink-100 text-sm font-medium">Total Investasi</h3>
                <p className="text-2xl font-bold mt-1">Rp {(totalSpent / 1000).toFixed(0)}k</p>
            </div>
             <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                <span className="material-symbols-outlined text-[120px]">savings</span>
            </div>
         </div>
      </div>

      {/* Course/Project Cards */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">auto_stories</span>
            Tugas Saya
        </h2>
        
        {orders.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-dashed border-slate-300 dark:border-slate-700">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-slate-400 text-3xl">post_add</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Belum ada tugas</h3>
                <p className="text-slate-500 mb-6">Mulai perjalanan akademikmu dengan request tugas pertamamu.</p>
                <Link href="/checkout" className="text-primary font-bold hover:underline">Buat Pesanan Sekarang &rarr;</Link>
            </div>
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {orders.map((order) => {
                    const progress = getProgress(order);
                    const remainingAmount = order.totalAmount - order.paidAmount;
                    const canSettle = order.workStatus === "COMPLETED" && remainingAmount > 0;
                    
                    return (
                        <div key={order.id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-xl hover:shadow-slate-100 dark:hover:shadow-none transition-all duration-300 group relative overflow-hidden">
                             {/* Top Stripe Color */}
                             <div className={`absolute top-0 left-0 w-1 h-full ${progress.color}`} />
                             
                             <div className="flex justify-between items-start mb-4 pl-4">
                                <div className="flex gap-4 items-center">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg ${progress.color}`}>
                                        <span className="material-symbols-outlined">
                                            {order.status === 'PAID' ? 'history_edu' : 'assignment'}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                                            {order.package?.name || "Tugas Custom"}
                                        </h3>
                                        <p className="text-xs text-slate-500 font-mono">ID: {order.orderId}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                     <span className={`px-3 py-1 rounded-full text-xs font-bold ${progress.bg} ${progress.text}`}>
                                        {progress.label}
                                     </span>
                                </div>
                             </div>
                             
                             {/* Progress Bar */}
                             <div className="pl-4 mb-4">
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="font-medium text-slate-600 dark:text-slate-400">Progress</span>
                                    <span className="font-bold text-slate-900 dark:text-white">{progress.percent}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full transition-all duration-1000 ease-out ${progress.color}`} 
                                        style={{ width: `${progress.percent}%` }}
                                    ></div>
                                </div>
                             </div>

                             {/* Financial Info */}
                             <div className="pl-4 mb-4 flex justify-between items-center text-sm bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg">
                                <span className="text-slate-500">Pembayaran</span>
                                <div className="text-right">
                                    <span className="font-bold text-emerald-600">Rp {order.paidAmount.toLocaleString("id-ID")}</span>
                                    <span className="text-slate-400 text-xs"> / Rp {order.totalAmount.toLocaleString("id-ID")}</span>
                                </div>
                             </div>

                             {/* Footer Actions */}
                             <div className="pl-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
                                
                                {order.status === "PENDING" && order.paymentUrl ? (
                                    <a href={order.paymentUrl} target="_blank" className="btn-primary w-full px-4 py-2 rounded-lg text-sm flex items-center justify-center gap-2">
                                        Lanjut Bayar <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                                    </a>
                                ) : canSettle ? (
                                    <div className="w-full">
                                        <p className="text-xs text-center text-emerald-600 mb-2 font-medium">Pekerjaan selesai! Segera lunasi untuk unduh file.</p>
                                        <SettlementButton orderId={order.id} amount={remainingAmount} />
                                    </div>
                                ) : (
                                    <p className="text-xs text-slate-400 italic text-center w-full">
                                        {order.workStatus === "COMPLETED" ? "Tugas selesai & lunas." : "Menunggu update admin..."}
                                    </p>
                                )}
                             </div>
                        </div>
                    );
                })}
            </div>
        )}
      </div>

    </main>
  );
}
