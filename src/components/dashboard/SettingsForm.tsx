"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function SettingsForm({ user }: { user: any }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: "", text: "" });

    const formData = new FormData(e.currentTarget);
    const payload = {
      name: formData.get("name"),
      phone: formData.get("phone"),
    };

    try {
      await axios.post("/api/user/update", payload);
      setMsg({ type: "success", text: "Profil berhasil diperbarui" });
      router.refresh();
    } catch (error: any) {
      setMsg({ type: "error", text: error.response?.data?.error || "Gagal update profil" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: "", text: "" });

    const formData = new FormData(e.currentTarget);
    const newPassword = formData.get("newPassword");
    const confirmPassword = formData.get("confirmPassword");

    if (newPassword !== confirmPassword) {
      setMsg({ type: "error", text: "Konfirmasi password tidak cocok" });
      setLoading(false);
      return;
    }

    try {
      await axios.post("/api/user/update", { newPassword });
      setMsg({ type: "success", text: "Password berhasil diperbarui" });
      (e.target as HTMLFormElement).reset();
    } catch (error: any) {
      setMsg({ type: "error", text: error.response?.data?.error || "Gagal update password" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8">
        {msg.text && (
            <div className={`p-4 rounded-lg ${msg.type === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {msg.text}
            </div>
        )}

        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">person</span>
                Profil Saya
            </h2>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nama Lengkap</label>
                        <input name="name" type="text" defaultValue={user.name} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                        <input type="email" defaultValue={user.email || ""} disabled className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-not-allowed" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nomor WhatsApp</label>
                        <input name="phone" type="tel" defaultValue={user.phone || ""} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900" />
                    </div>
                </div>
                <div className="pt-2">
                    <button type="submit" disabled={loading} className="btn-primary px-6 py-2 rounded-lg text-sm bg-primary text-white hover:bg-primary-dark">
                        {loading ? "Menyimpan..." : "Simpan Perubahan"}
                    </button>
                </div>
            </form>
        </div>

        {/* Security Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">lock</span>
                Keamanan
            </h2>
            <form onSubmit={handleUpdatePassword} className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Ganti Password</label>
                    <input name="newPassword" type="password" placeholder="Password Baru" className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 mb-2" />
                    <input name="confirmPassword" type="password" placeholder="Konfirmasi Password Baru" className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900" />
                </div>
                <div className="pt-2">
                    <button type="submit" disabled={loading} className="px-6 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 text-sm">
                         {loading ? "Menyimpan..." : "Update Password"}
                    </button>
                </div>
            </form>
        </div>
    </div>
  );
}
