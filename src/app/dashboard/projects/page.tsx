import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

async function getUserSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("user_token")?.value;
  if (!token) return null;
  try {
    return JSON.parse(Buffer.from(token, "base64").toString());
  } catch {
    return null;
  }
}

export default async function ProjectsPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const orders = await prisma.transaction.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
    include: { package: true },
  });

  const getProgress = (order: typeof orders[0]) => {
     if (order.status === "PENDING") return { percent: 20, label: "Menunggu Pembayaran", color: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-600" };
     if (order.status === "FAILED") return { percent: 100, label: "Dibatalkan", color: "bg-red-500", bg: "bg-red-50", text: "text-red-600" };
     if (order.status === "PAID") {
        switch (order.workStatus) {
            case "QUEUED": return { percent: 40, label: "Dalam Antrian", color: "bg-blue-400", bg: "bg-blue-50", text: "text-blue-600" };
            case "IN_PROGRESS": return { percent: 60, label: "Sedang Dikerjakan", color: "bg-blue-600", bg: "bg-blue-100", text: "text-blue-700" };
            case "REVISION": return { percent: 80, label: "Revisi", color: "bg-orange-500", bg: "bg-orange-50", text: "text-orange-600" };
            case "COMPLETED": return { percent: 100, label: "Selesai", color: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-600" };
            default: return { percent: 50, label: "Memproses", color: "bg-blue-500", bg: "bg-blue-50", text: "text-blue-600" };
        }
    }
    return { percent: 0, label: "Unknown", color: "bg-slate-500", bg: "bg-slate-50", text: "text-slate-600" };
  };

  return (
    <main className="p-6 md:p-8 space-y-8 animate-in fade-in duration-500">
     <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-5">
        <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Tugas Saya</h1>
            <p className="text-slate-500 mt-1">Daftar semua tugas dan proyek yang Anda miliki.</p>
        </div>
         <Link href="/dashboard/create-order" className="hidden md:flex btn-primary px-6 py-2 rounded-xl text-sm font-bold items-center gap-2">
            <span className="material-symbols-outlined">add_circle</span> Tambah Tugas
        </Link>
      </div>

       {orders.length === 0 ? (
            <div className="text-center py-20">
                <span className="material-symbols-outlined text-slate-300 text-6xl">school</span>
                <p className="text-slate-500 mt-4">Belum ada tugas.</p>
                <Link href="/checkout" className="text-primary hover:underline mt-2 inline-block">Order Sekarang</Link>
            </div>
       ) : (
        <div className="grid grid-cols-1 gap-4">
            {orders.map(order => {
                const progress = getProgress(order);
                return (
                    <div key={order.id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow flex flex-col md:flex-row gap-6 items-center">
                        <div className={`h-16 w-16 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg ${progress.color}`}>
                             <span className="material-symbols-outlined text-3xl">
                                {order.workStatus === 'COMPLETED' ? 'verified' : 'auto_stories'}
                             </span>
                        </div>
                        <div className="flex-1 w-full text-center md:text-left">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">{order.package?.name || "Custom Order"}</h3>
                            <p className="text-slate-500 text-sm mb-3">Order ID: {order.orderId}</p>
                            
                            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 mb-2 overflow-hidden">
                                <div className={`h-2.5 rounded-full ${progress.color}`} style={{ width: `${progress.percent}%` }}></div>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="font-medium text-slate-600 dark:text-slate-400">{progress.label}</span>
                                <span className="font-bold text-slate-900 dark:text-white">{progress.percent}%</span>
                            </div>
                        </div>
                        <div className="w-full md:w-auto shrink-0 flex flex-col gap-2">
                             <Link href={`/dashboard/orders/${order.id}`} className="px-6 py-2 rounded-lg border border-slate-200 dark:border-slate-600 font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 text-center transition-colors">
                                Lihat Detail
                            </Link>
                             {order.status === "PENDING" && order.paymentUrl && (
                                <a href={order.paymentUrl} target="_blank" className="px-6 py-2 rounded-lg bg-primary text-white font-bold hover:bg-primary-dark text-center transition-colors">
                                    Bayar
                                </a>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
       )}
    </main>
  );
}
