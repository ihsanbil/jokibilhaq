"use client";

import { useState, useEffect } from "react";

interface AdminHeaderProps {
  user: {
    name: string;
    email: string;
  };
  onToggleSidebar: () => void;
}

export default function AdminHeader({ user, onToggleSidebar }: AdminHeaderProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [notifications, setNotifications] = useState<{id: string, title: string, message: string, time: string}[]>([]);

  useEffect(() => {
    fetch('/api/admin/notifications')
      .then(res => res.json())
      .then(data => {
        if(data.success) setNotifications(data.data);
      })
      .catch(err => console.error("Notif fetch failed", err));
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 flex items-center justify-between gap-4">
      {/* Mobile Menu Toggle */}
      <button 
        onClick={onToggleSidebar}
        className="lg:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
      >
        <span className="material-symbols-outlined">menu</span>
      </button>

      {/* Search - Hidden on Small Screens, Visible on Large */}
      <div className="hidden lg:flex items-center gap-4 flex-1">
        <div className="relative max-w-md w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">
            search
          </span>
          <input
            type="text"
            placeholder="Cari pesanan..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 border-0 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
            <button 
                onClick={() => {
                  setShowNotifDropdown(!showNotifDropdown);
                  setShowDropdown(false);
                }}
                className="relative p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
            >
            <span className="material-symbols-outlined text-[24px]">notifications</span>
            {notifications.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            )}
            </button>

            {showNotifDropdown && (
                <div className="fixed inset-x-4 top-[70px] md:absolute md:right-0 md:top-full md:mt-2 md:w-80 md:inset-auto bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                        <h4 className="font-semibold text-slate-900 dark:text-white text-sm">Notifikasi</h4>
                        <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">{notifications.length} Baru</span>
                    </div>
                    <div className="max-h-[300px] overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                                Tidak ada notifikasi baru
                            </div>
                        ) : (
                            notifications.map((notif) => (
                                <div key={notif.id} className="p-4 border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer block">
                                    <div className="flex gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                                            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-900 dark:text-white">{notif.title}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{notif.message}</p>
                                            <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                                                <span className="material-symbols-outlined text-[10px]">schedule</span>
                                                {new Date(notif.time).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    {notifications.length > 0 && (
                         <a href="/admin/orders" className="block text-center py-3 text-xs font-medium text-primary hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border-t border-slate-100 dark:border-slate-700">
                            Lihat Semua Pesanan
                        </a>
                    )}
                </div>
            )}
        </div>


        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowDropdown(!showDropdown);
              setShowNotifDropdown(false);
            }}
            className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white text-sm font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <span className="material-symbols-outlined text-slate-400 text-[20px]">
              expand_more
            </span>
          </button>
          
           {showDropdown && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                <p className="text-sm font-medium text-slate-900 dark:text-white">{user.name}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              <a
                href="/admin/settings"
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <span className="material-symbols-outlined text-[18px]">settings</span>
                Pengaturan
              </a>
              <a
                href="/api/auth/logout"
                className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                Logout
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
