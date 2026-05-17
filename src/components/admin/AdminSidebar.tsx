"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface MenuItem {
  href?: string;
  icon: string;
  label: string;
  children?: { href: string; icon: string; label: string }[];
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

const menuSections: MenuSection[] = [
  {
    title: "DASHBOARD",
    items: [
      { href: "/admin", icon: "dashboard", label: "Dashboard" },
      { href: "/admin/kanban", icon: "view_kanban", label: "Workspace" },
    ],
  },
  {
    title: "MASTER DATA",
    items: [
      {
        icon: "folder_managed",
        label: "Manajemen",
        children: [
          { href: "/admin/packages", icon: "inventory_2", label: "Paket Layanan" },
          { href: "/admin/customers", icon: "people", label: "Pelanggan" },
          { href: "/admin/content", icon: "edit_note", label: "Konten Website" },
          { href: "/admin/admins", icon: "shield_person", label: "Admin" },
        ],
      },
    ],
  },
  {
    title: "TRANSAKSI",
    items: [
      { href: "/admin/orders", icon: "receipt_long", label: "Pesanan" },
      { href: "/admin/payments", icon: "payments", label: "Pembayaran" },
      { href: "/admin/withdraw", icon: "account_balance_wallet", label: "Penarikan" },
    ],
  },
  {
    title: "SISTEM",
    items: [
      { href: "/admin/settings", icon: "settings", label: "Pengaturan" },
    ],
  },
];

interface AdminSidebarProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ user, isOpen, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const [openDropdowns, setOpenDropdowns] = useState<string[]>(["Manajemen"]);

  const toggleDropdown = (label: string) => {
    setOpenDropdowns((prev) =>
      prev.includes(label)
        ? prev.filter((l) => l !== label)
        : [...prev, label]
    );
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  const isDropdownActive = (children: MenuItem["children"]) => {
    return children?.some((child) => isActive(child.href));
  };

  return (
    <>
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between gap-3 px-6 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-lg shadow-primary/30">
              <span className="material-symbols-outlined text-white text-[20px]">
                school
              </span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">Joki Bilhaq</h1>
              <p className="text-xs text-slate-400">Admin Panel</p>
            </div>
          </div>
          {/* Close button for mobile */}
          <button 
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
          {menuSections.map((section) => (
            <div key={section.title}>
              {/* Section Title */}
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2 px-3">
                {section.title}
              </p>

              {/* Menu Items */}
              <div className="space-y-1">
                {section.items.map((item) => {
                  // Dropdown Menu
                  if (item.children) {
                    const isOpen = openDropdowns.includes(item.label);
                    const hasActiveChild = isDropdownActive(item.children);

                    return (
                      <div key={item.label}>
                        <button
                          onClick={() => toggleDropdown(item.label)}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                            hasActiveChild
                              ? "bg-primary/10 text-primary"
                              : "text-slate-400 hover:bg-slate-800 hover:text-white"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined text-[20px]">
                              {item.icon}
                            </span>
                            {item.label}
                          </div>
                          <span
                            className={`material-symbols-outlined text-[18px] transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          >
                            expand_more
                          </span>
                        </button>

                        {/* Dropdown Children */}
                        {isOpen && (
                          <div className="mt-1 ml-4 pl-4 border-l border-slate-700 space-y-1">
                            {item.children.map((child) => (
                              <Link
                                key={child.href}
                                href={child.href}
                                onClick={onClose}
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                  isActive(child.href)
                                    ? "bg-primary text-white"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                }`}
                              >
                                <span className="material-symbols-outlined text-[18px]">
                                  {child.icon}
                                </span>
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  // Regular Menu Item
                  return (
                    <Link
                      key={item.href}
                      href={item.href!}
                      onClick={onClose}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        isActive(item.href!)
                          ? "bg-primary text-white shadow-lg shadow-primary/20"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {item.icon}
                      </span>
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Info */}
        <div className="shrink-0 p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white text-sm font-bold shadow-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.role}</p>
            </div>
            <Link
              href="/api/auth/logout"
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-all"
              title="Logout"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
