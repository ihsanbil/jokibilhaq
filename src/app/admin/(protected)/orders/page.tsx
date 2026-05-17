"use client";

import { useState, useEffect } from "react";
import axios from "axios";

interface Order {
  id: string;
  orderId: string;
  amount: number;
  status: string;
  paymentMethod: string | null;
  customerName: string;
  customerWhatsapp: string;
  customerNotes: string | null;
  veripayReference: string | null;
  createdAt: string;
  package: {
    id: string;
    name: string;
  } | null;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchOrders = async () => {
    try {
      const response = await axios.get("/api/admin/orders");
      setOrders(response.data.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const openDetailModal = (order: Order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    setUpdating(true);
    try {
      await axios.put(`/api/admin/orders/${orderId}`, { status: newStatus });
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error: any) {
      alert(error.response?.data?.error || "Gagal mengupdate status");
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: "bg-amber-100 text-amber-700",
      PAID: "bg-emerald-100 text-emerald-700",
      FAILED: "bg-red-100 text-red-700",
      EXPIRED: "bg-slate-100 text-slate-700",
    };
    return styles[status] || styles.PENDING;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Pesanan
          </h1>
          <p className="text-slate-500">Kelola semua pesanan masuk</p>
        </div>
      </div>

      {/* Table */}
      {/* Responsive View */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        {/* Mobile View: Cards */}
        <div className="block md:hidden divide-y divide-slate-200 dark:divide-slate-700">
           {loading ? (
             <div className="p-6 text-center text-slate-500">Memuat...</div>
           ) : orders.length === 0 ? (
             <div className="p-6 text-center text-slate-500">Belum ada pesanan</div>
           ) : (
             orders.map((order) => (
                <div key={order.id} className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                        <div>
                             <p className="font-mono text-xs text-slate-500">{order.orderId}</p>
                             <p className="font-bold text-slate-900 dark:text-white text-lg mt-1">Rp {order.amount.toLocaleString("id-ID")}</p>
                        </div>
                        <select
                            value={order.status}
                            onChange={(e) => updateStatus(order.id, e.target.value)}
                            disabled={updating}
                            className={`text-xs font-bold px-3 py-1.5 rounded-full border-0 cursor-pointer appearance-none ${getStatusBadge(order.status)}`}
                        >
                            <option value="PENDING">PENDING</option>
                            <option value="PAID">PAID</option>
                            <option value="FAILED">FAILED</option>
                            <option value="EXPIRED">EXPIRED</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <span className="material-symbols-outlined text-[16px]">person</span>
                        {order.customerName}
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-700">
                         <span>{order.package?.name || "-"}</span>
                         <button
                            onClick={() => openDetailModal(order)}
                            className="text-primary hover:text-primary-dark font-medium flex items-center gap-1"
                         >
                            Detail
                            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                         </button>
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
                  Pelanggan
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Paket
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Total
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Status
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Tanggal
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">
                    Memuat...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">
                    Belum ada pesanan
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-sm font-mono text-slate-900 dark:text-white">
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
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        disabled={updating}
                        className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${getStatusBadge(order.status)}`}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PAID">PAID</option>
                        <option value="FAILED">FAILED</option>
                        <option value="EXPIRED">EXPIRED</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => openDetailModal(order)}
                        className="text-primary hover:underline text-sm flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-lg m-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Detail Pesanan
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Order ID */}
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <span className="text-sm text-slate-500">Order ID</span>
                <span className="font-mono font-medium text-slate-900 dark:text-white">
                  {selectedOrder.orderId}
                </span>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <span className="text-sm text-slate-500">Status</span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedOrder.status)}`}>
                  {selectedOrder.status}
                </span>
              </div>

              {/* Customer Info */}
              <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg space-y-3">
                <h3 className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">person</span>
                  Informasi Pelanggan
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">Nama</p>
                    <p className="font-medium text-slate-900 dark:text-white">{selectedOrder.customerName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">WhatsApp</p>
                    <a
                      href={`https://wa.me/62${selectedOrder.customerWhatsapp.replace(/^0/, "")}`}
                      target="_blank"
                      className="font-medium text-primary hover:underline"
                    >
                      {selectedOrder.customerWhatsapp}
                    </a>
                  </div>
                </div>
                {selectedOrder.customerNotes && (
                  <div>
                    <p className="text-slate-500 text-sm">Catatan</p>
                    <p className="text-sm text-slate-900 dark:text-white">{selectedOrder.customerNotes}</p>
                  </div>
                )}
              </div>

              {/* Package & Payment */}
              <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg space-y-3">
                <h3 className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">payments</span>
                  Pembayaran
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">Paket</p>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {selectedOrder.package?.name || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Jumlah</p>
                    <p className="font-bold text-lg text-primary">
                      Rp {selectedOrder.amount.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Metode</p>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {selectedOrder.paymentMethod || "QRIS"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Ref. Veripay</p>
                    <p className="font-mono text-xs text-slate-600">
                      {selectedOrder.veripayReference || "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Date */}
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <span className="text-sm text-slate-500">Tanggal Pesanan</span>
                <span className="text-sm text-slate-900 dark:text-white">
                  {formatDate(selectedOrder.createdAt)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <a
                  href={`https://wa.me/62${selectedOrder.customerWhatsapp.replace(/^0/, "")}?text=Halo ${selectedOrder.customerName}, pesanan Anda dengan ID ${selectedOrder.orderId} telah kami terima. Terima kasih!`}
                  target="_blank"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                >
                  <span className="material-symbols-outlined text-[20px]">chat</span>
                  Hubungi via WA
                </a>
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
