"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar({ session, onClose }: { session: any, onClose?: () => void }) {
  const pathname = usePathname();

  // Grouped Menu Items
  const menuGroups = [
    {
      title: "DASHBOARD",
      items: [
        { icon: "dashboard", label: "Dashboard", href: "/dashboard" },
      ]
    },
    {
      title: "MASTER DATA",
      items: [
        { icon: "school", label: "Tugas Saya", href: "/dashboard/projects" },
      ]
    },
    {
      title: "TRANSAKSI",
      items: [
        { icon: "add_circle", label: "Order Baru", href: "/dashboard/create-order" },
        { icon: "receipt_long", label: "Riwayat Bayar", href: "/dashboard/payments" },
      ]
    },
    {
      title: "PENGATURAN",
      items: [
        { icon: "settings", label: "Pengaturan", href: "/dashboard/settings" },
      ]
    }
  ];

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
      <div className="flex flex-col h-full bg-white dark:bg-slate-800">
        <div className="p-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-700">
             <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <span className="material-symbols-outlined text-[20px]">school</span>
                </div>
                <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300">
                JokiAcademy
                </span>
            </div>
            {/* Close button for mobile */}
            <button onClick={onClose} className="md:hidden text-slate-400 hover:text-slate-600">
                <span className="material-symbols-outlined">close</span>
            </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
            {menuGroups.map((group, idx) => (
                <div key={idx} className="mb-6">
                    <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                        {group.title}
                    </p>
                    <nav className="space-y-1">
                        {group.items.map((item) => {
                            const active = isActive(item.href);
                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={onClose} // Auto close on mobile
                                    className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group ${
                                        active 
                                        ? "bg-primary/10 text-primary font-medium shadow-sm" 
                                        : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-primary"
                                    }`}
                                >
                                    <span className={`material-symbols-outlined text-[20px] transition-colors ${active ? "text-primary" : "text-slate-400 group-hover:text-primary"}`}>
                                        {item.icon}
                                    </span>
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            ))}
            
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-4 text-white relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-default mt-auto">
                <div className="relative z-10">
                    <p className="text-xs font-medium text-blue-100 mb-1">Status Member</p>
                    <p className="font-bold text-lg mb-3">Student Pro</p>
                    <button className="text-xs bg-white/20 hover:bg-white/30 backdrop-blur-md px-3 py-1.5 rounded-lg transition-colors">
                        Lihat Benefit
                    </button>
                </div>
                <span className="material-symbols-outlined absolute -bottom-4 -right-4 text-[100px] text-white/10 rotate-12 group-hover:rotate-6 transition-transform">workspace_premium</span>
            </div>
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-700">
             <div className="flex items-center gap-3 px-2">
                <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-bold border-2 border-slate-200 dark:border-slate-600">
                    {session.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{session.name}</p>
                    <p className="text-xs text-slate-500 truncate">Student</p>
                </div>
                <a href="/api/auth/logout" className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg" title="Logout">
                    <span className="material-symbols-outlined text-[20px]">logout</span>
                </a>
            </div>
        </div>
      </div>
  );
}
