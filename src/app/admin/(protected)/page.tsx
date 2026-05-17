import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

import { getAdminSession } from "@/lib/auth-helper";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  
  if (!session) {
    redirect("/admin/login");
  }

  // Fetch statistics
  const [totalOrders, pendingOrders, paidOrders, totalRevenue, recentOrders] = await Promise.all([
    prisma.transaction.count(),
    prisma.transaction.count({ where: { status: "PENDING" } }),
    prisma.transaction.count({ where: { status: "PAID" } }),
    prisma.transaction.aggregate({
      where: { status: "PAID" },
      _sum: { amount: true },
    }),
    prisma.transaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { package: true },
    }),
  ]);

  const stats = [
    { 
      label: "Total Pesanan", 
      value: totalOrders, 
      icon: "receipt_long", 
      color: "bg-blue-500",
      change: "+12%"
    },
    { 
      label: "Pesanan Baru", 
      value: pendingOrders, 
      icon: "pending_actions", 
      color: "bg-amber-500",
      change: "Menunggu"
    },
    { 
      label: "Pesanan Selesai", 
      value: paidOrders, 
      icon: "check_circle", 
      color: "bg-emerald-500",
      change: "+8%"
    },
    { 
      label: "Total Pendapatan", 
      value: `Rp ${(totalRevenue._sum.amount || 0).toLocaleString("id-ID")}`, 
      icon: "payments", 
      color: "bg-primary",
      change: "+15%"
    },
  ];

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400",
      PAID: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400",
      FAILED: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400",
      EXPIRED: "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-400",
    };
    return styles[status] || styles.PENDING;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Selamat datang, {session.name}! Berikut ringkasan bisnis Anda.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-emerald-600">{stat.change}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <span className="material-symbols-outlined text-white text-[24px]">
                  {stat.icon}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Pesanan Terbaru
          </h2>
          <Link
            href="/admin/orders"
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            Lihat Semua
            <span className="material-symbols-outlined text-[16px]">
              arrow_forward
            </span>
          </Link>
        </div>
        
        {/* Mobile View: Vertical Cards */}
        <div className="block md:hidden">
          {recentOrders.length === 0 ? (
            <div className="p-6 text-center text-slate-500">Belum ada pesanan</div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-700">
              {recentOrders.map((order) => (
                <div key={order.id} className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">#{order.orderId}</p>
                      <p className="text-sm text-slate-500">{order.customerName}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600 dark:text-slate-300">{order.package?.name || "-"}</span>
                    <span className="font-medium text-slate-900 dark:text-white">Rp {order.amount.toLocaleString("id-ID")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Desktop View: Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider px-6 py-3">
                  Order ID
                </th>
                <th className="text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider px-6 py-3">
                  Pelanggan
                </th>
                <th className="text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider px-6 py-3">
                  Paket
                </th>
                <th className="text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider px-6 py-3">
                  Total
                </th>
                <th className="text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider px-6 py-3">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">
                    Belum ada pesanan
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">
                      {order.orderId}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-slate-500">{order.customerWhatsapp}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                      {order.package?.name || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">
                      Rp {order.amount.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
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
    </div>
  );
}
