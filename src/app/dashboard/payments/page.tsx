import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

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

export default async function PaymentsPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const orders = await prisma.transaction.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
    include: { package: true },
  });

  return (
    <main className="p-6 md:p-8 space-y-8 animate-in fade-in duration-500">
      <div className="border-b border-slate-200 dark:border-slate-700 pb-5">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Riwayat Bayar</h1>
        <p className="text-slate-500 mt-1">Rekap semua transaksi pembayaran Anda.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
        
        {/* Mobile View: Cards */}
        <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-700">
             {orders.length === 0 ? (
                <div className="p-6 text-center text-slate-500">Belum ada data transaksi</div>
             ) : (
                orders.map(order => (
                    <div key={order.id} className="p-4 space-y-3">
                         <div className="flex justify-between items-start">
                             <div>
                                 <p className="font-bold text-slate-900 dark:text-white">{order.package?.name || "Custom Order"}</p>
                                 <p className="text-xs text-slate-500 font-mono">#{order.orderId}</p>
                             </div>
                             <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold
                                ${order.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 
                                  order.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}
                             `}>
                                {order.status}
                             </span>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500">
                                {new Date(order.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                                Rp {order.amount.toLocaleString("id-ID")}
                            </span>
                         </div>
                    </div>
                ))
             )}
        </div>

        {/* Desktop View: Table */}
        <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                        <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">ID Transaksi</th>
                        <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">Layanan</th>
                        <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">Tanggal</th>
                        <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">Nominal</th>
                        <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300 text-center">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {orders.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Belum ada data transaksi</td>
                        </tr>
                    ) : (
                        orders.map(order => (
                            <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                <td className="px-6 py-4 font-mono text-slate-500">{order.orderId}</td>
                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{order.package?.name || "Custom Order"}</td>
                                <td className="px-6 py-4 text-slate-500">
                                    {new Date(order.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })}
                                </td>
                                <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                                    Rp {order.amount.toLocaleString("id-ID")}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold
                                        ${order.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 
                                          order.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}
                                    `}>
                                        {order.status}
                                    </span>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </main>
  );
}
