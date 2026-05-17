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

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getUserSession();
  if (!session) redirect("/login");

  const order = await prisma.transaction.findUnique({
    where: { id },
    include: { package: true },
  });

  if (!order || order.userId !== session.id) {
    redirect("/dashboard");
  }

  // Same status badge logic
  const getStatusBadge = (status: string) => {
     const styles: Record<string, { bg: string; text: string; icon: string; border: string }> = {
      PENDING: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", icon: "schedule" },
      PAID: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", icon: "verified" },
      FAILED: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", icon: "error" },
      EXPIRED: { bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200", icon: "timer_off" },
    };
    return styles[status] || styles.PENDING;
  };
   const badge = getStatusBadge(order.status);

  return (
    <main className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard" className="hover:text-primary">Dashboard</Link>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <span className="text-slate-900 font-medium">Detail Order</span>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Main Info */}
        <div className="flex-1 space-y-6">
             <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-full h-2 ${badge.bg.replace('bg-', 'bg-').split(' ')[0]}-500`} /> 
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">{order.package?.name || "Joki Custom"}</h1>
                        <p className="font-mono text-slate-500">#{order.orderId}</p>
                    </div>
                    <div className={`px-4 py-2 rounded-full border ${badge.border} ${badge.bg} ${badge.text} font-bold flex items-center gap-2`}>
                        <span className="material-symbols-outlined">{badge.icon}</span> {order.status}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6 text-sm">
                    <div>
                        <p className="text-slate-500 mb-1">Tanggal Order</p>
                        <p className="font-medium text-slate-900 dark:text-white">
                            {new Date(order.createdAt).toLocaleDateString("id-ID", { dateStyle: 'full' })}
                        </p>
                    </div>
                     <div>
                        <p className="text-slate-500 mb-1">Metode Pembayaran</p>
                        <p className="font-medium text-slate-900 dark:text-white">Qris / Transfer</p>
                    </div>
                </div>
             </div>

             {/* Order Timeline / Tasks Progress could go here */}
             <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Progress Pengerjaan</h3>
                {/* Placeholder Timeline */}
                <div className="space-y-6 pl-4 border-l-2 border-slate-100 dark:border-slate-700 ml-2">
                    <div className="relative">
                        <div className="absolute -left-[21px] top-0 h-4 w-4 rounded-full bg-primary ring-4 ring-white dark:ring-slate-800" />
                        <p className="text-sm font-bold text-slate-900 dark:text-white">Order Dibuat</p>
                        <p className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleTimeString()}</p>
                    </div>
                    {order.status === 'PAID' && (
                         <div className="relative">
                            <div className="absolute -left-[21px] top-0 h-4 w-4 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-800" />
                            <p className="text-sm font-bold text-slate-900 dark:text-white">Pembayaran Diterima</p>
                        </div>
                    )}
                     <div className="relative opacity-50">
                        <div className="absolute -left-[21px] top-0 h-4 w-4 rounded-full bg-slate-300 ring-4 ring-white dark:ring-slate-800" />
                        <p className="text-sm font-bold text-slate-900 dark:text-white">Tugas Selesai</p>
                    </div>
                </div>
             </div>
        </div>

        {/* Sidebar Info */}
        <div className="w-full md:w-80 space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Rincian Biaya</h3>
                <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-slate-500">Harga Layanan</span>
                        <span className="font-medium">Rp {order.amount.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-500">Biaya Admin</span>
                        <span className="font-medium">Rp 0</span>
                    </div>
                    <div className="border-t border-slate-100 dark:border-slate-700 pt-3 flex justify-between">
                        <span className="font-bold text-slate-900">Total</span>
                        <span className="font-bold text-primary text-lg">Rp {order.amount.toLocaleString("id-ID")}</span>
                    </div>
                </div>
                {order.status === "PENDING" && order.paymentUrl && (
                    <a href={order.paymentUrl} target="_blank" className="btn-primary w-full py-3 rounded-xl mt-6 flex justify-center items-center gap-2">
                         Bayar Sekarang <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                    </a>
                )}
            </div>
        </div>
      </div>
    </main>
  );
}
