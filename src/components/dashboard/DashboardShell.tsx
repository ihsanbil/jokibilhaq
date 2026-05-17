"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";

export default function DashboardShell({ 
    children, 
    session 
}: { 
    children: React.ReactNode;
    session: any;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">
        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
            <div 
                className="fixed inset-0 z-20 bg-black/50 backdrop-blur-sm md:hidden animate-in fade-in"
                onClick={() => setIsSidebarOpen(false)}
            />
        )}

        {/* Sidebar */}
        <div className={`
            fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-slate-800 transition-transform duration-300 transform
            md:translate-x-0 md:static border-r border-slate-200 dark:border-slate-700
            ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}>
            <Sidebar session={session} onClose={() => setIsSidebarOpen(false)} />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
            {/* Mobile Header */}
            <header className="md:hidden bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 sticky top-0 z-20 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white">
                        <span className="material-symbols-outlined text-[20px]">school</span>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">JokiAcademy</span>
                </div>
                <button 
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-2 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg"
                >
                    <span className="material-symbols-outlined">menu</span>
                </button>
            </header>

            <main className="flex-1">
                {children}
            </main>
        </div>
    </div>
  );
}
