import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  
  if (!token) return null;
  
  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString());
    if (payload.type !== "admin" || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export default async function AdminPaymentsPage() {
  const session = await getAdminSession();
  
  if (!session) {
    redirect("/admin/login");
  }

  const payments = await prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    include: { package: true },
  });

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: "bg-amber-100 text-amber-700",
      PAID: "bg-emerald-100 text-emerald-700",
      FAILED: "bg-red-100 text-red-700",
      EXPIRED: "bg-slate-100 text-slate-700",
    };
    return styles[status] || styles.PENDING;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Pembayaran
        </h1>
        <p className="text-slate-500">Riwayat semua transaksi pembayaran</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        {/* Mobile View: Cards */}
        <div className="block md:hidden divide-y divide-slate-200 dark:divide-slate-700">
           {payments.length === 0 ? (
             <div className="p-6 text-center text-slate-500">Belum ada transaksi</div>
           ) : (
             payments.map((payment) => (
                <div key={payment.id} className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                        <div>
                             <p className="font-mono text-xs text-slate-500">{payment.orderId}</p>
                             <p className="font-bold text-slate-900 dark:text-white text-lg mt-1">Rp {payment.amount.toLocaleString("id-ID")}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${getStatusBadge(payment.status)}`}>
                            {payment.status}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm pt-2 border-t border-slate-50 dark:border-slate-700">
                        <div>
                            <p className="text-xs text-slate-500">Metode</p>
                            <p className="font-medium text-slate-900 dark:text-white">{payment.paymentMethod || "QRIS"}</p>
                        </div>
                         <div>
                            <p className="text-xs text-slate-500 text-right">Tanggal</p>
                            <p className="font-medium text-slate-900 dark:text-white text-right">
                                {new Date(payment.createdAt).toLocaleDateString("id-ID", {
                                    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                                })}
                            </p>
                        </div>
                    </div>
                </div>
             ))
           )}
        </div>

        {/* Desktop View: Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Order ID
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Metode
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Jumlah
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Status
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Veripay Ref
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Tanggal
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">
                    Belum ada transaksi
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-sm font-mono text-slate-900 dark:text-white">
                      {payment.orderId}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                      {payment.paymentMethod || "QRIS"}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">
                      Rp {payment.amount.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(payment.status)}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-slate-500">
                      {payment.veripayReference || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(payment.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
