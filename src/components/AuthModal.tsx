"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  redirectTo?: string;
  initialMode?: "login" | "register";
}

export default function AuthModal({ isOpen, onClose, redirectTo = "/checkout", initialMode = "login" }: AuthModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "verify" | "success">(initialMode);
  const [registerMethod, setRegisterMethod] = useState<"email" | "phone" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otp, setOtp] = useState("");
  const [activeIdentifier, setActiveIdentifier] = useState(""); // Stores email or phone being verified
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload: any = { password: formData.password };
    if (registerMethod === "email") payload.email = formData.email;
    else if (registerMethod === "phone") payload.phone = formData.phone;
    // Fallback for direct testing or if state is mixed, though UI prevents this
    else if (formData.email) payload.email = formData.email; 

    try {
      const response = await axios.post("/api/auth/login", payload);

      if (response.data.success) {
        onClose();
        router.push('/dashboard'); 
        router.refresh();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Password tidak cocok");
      setLoading(false);
      return;
    }

    const payload: any = {
        name: formData.name,
        password: formData.password,
    };
    if (registerMethod === "email") payload.email = formData.email;
    if (registerMethod === "phone") payload.phone = formData.phone;

    try {
      const response = await axios.post("/api/auth/register", payload);

      if (response.data.success) {
        setActiveIdentifier(registerMethod === "email" ? formData.email : formData.phone);
        setMode("verify");
        setError("");
        
        
        // DEV ONLY: Log OTP to console for easier testing
        // if (response.data.debugOtp) {
        //     console.log("🔐 [DEV] OTP CODE:", response.data.debugOtp);
        // }
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Registrasi gagal");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      
      const payload: any = { code: otp };
      if (registerMethod === "email") payload.email = activeIdentifier;
      else payload.phone = activeIdentifier;

      try {
          const res = await axios.post("/api/auth/verify", payload);
          if (res.data.success) {
              setMode("success");
          }
      } catch (err: any) {
          setError(err.response?.data?.error || "Verifikasi gagal");
      } finally {
          setLoading(false);
      }
  }

  // Reset state when opening/closing
  const resetState = () => {
      setMode(initialMode);
      setRegisterMethod(null);
      setError("");
      setFormData({ name: "", email: "", password: "", confirmPassword: "", phone: "" });
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => { onClose(); resetState(); }}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative p-6 pb-0">
          <button
            onClick={() => { onClose(); resetState(); }}
            className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
          >
            <span className="material-symbols-outlined">close</span>
          </button>

          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {mode === "login" ? "Masuk" : mode === "register" ? "Buat Akun" : mode === "verify" ? "Verifikasi" : "Sukses"}
            </h2>
          </div>

          {/* Mode Tabs (Only visible in Login/Register) */}
          {mode !== "verify" && (
            <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
                <button
                    onClick={() => { setMode("login"); setRegisterMethod(null); }}
                    className={`flex-1 py-3 text-sm font-medium border-b-2 transition-all ${mode === "login" ? "border-primary text-primary" : "border-transparent text-slate-500"}`}
                >Masuk</button>
                <button
                    onClick={() => { setMode("register"); setRegisterMethod(null); }}
                    className={`flex-1 py-3 text-sm font-medium border-b-2 transition-all ${mode === "register" ? "border-primary text-primary" : "border-transparent text-slate-500"}`}
                >Daftar</button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 pt-0">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              {error}
            </div>
          )}

            {/* Login Mode */}
            {mode === "login" ? (
             <>
                {!registerMethod ? (
                     <div className="space-y-3">
                        <button onClick={() => setRegisterMethod("email")} className="w-full py-3 px-4 rounded-lg border border-slate-200 hover:border-primary hover:bg-primary/5 flex items-center gap-3 transition-all group">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-primary group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">mail</span>
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-slate-900 group-hover:text-primary">Masuk dengan Email</p>
                                <p className="text-xs text-slate-500">Gunakan alamat email terdaftar</p>
                            </div>
                            <span className="material-symbols-outlined ml-auto text-slate-400">chevron_right</span>
                        </button>
                        <button onClick={() => setRegisterMethod("phone")} className="w-full py-3 px-4 rounded-lg border border-slate-200 hover:border-green-500 hover:bg-green-50 flex items-center gap-3 transition-all group">
                            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 group-hover:bg-green-500 group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">chat</span>
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-slate-900 group-hover:text-green-600">Masuk dengan WhatsApp</p>
                                <p className="text-xs text-slate-500">Gunakan nomor HP terdaftar</p>
                            </div>
                            <span className="material-symbols-outlined ml-auto text-slate-400">chevron_right</span>
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleLogin} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                        <button type="button" onClick={() => setRegisterMethod(null)} className="text-xs text-slate-500 hover:text-primary flex items-center gap-1 mb-2">
                             <span className="material-symbols-outlined text-[14px]">arrow_back</span> Kembali
                        </button>

                        {registerMethod === "email" ? (
                             <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} required autoComplete="email" className="input-field w-full px-4 py-2 border rounded-lg" placeholder="email@contoh.com" />
                            </div>
                        ) : (
                             <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nomor WhatsApp</label>
                                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required autoComplete="tel" className="input-field w-full px-4 py-2 border rounded-lg" placeholder="08123456789" />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                            <input type="password" name="password" value={formData.password} onChange={handleChange} required autoComplete="current-password" className="input-field w-full px-4 py-2 border rounded-lg" placeholder="••••••••" />
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full py-3 rounded-lg bg-primary text-white font-bold hover:bg-primary-dark">
                            {loading ? "Memproses..." : "Masuk Sekarang"}
                        </button>
                        <p className="text-center text-sm text-slate-500 mt-4">
                            Belum punya akun? <button type="button" onClick={() => { setMode("register"); setRegisterMethod(null); }} className="text-primary font-bold hover:underline">Daftar</button>
                        </p>
                    </form>
                )}
             </>
           ) : mode === "register" ? (
            <>
                {!registerMethod ? (
                    <div className="space-y-3">
                        <button onClick={() => setRegisterMethod("email")} className="w-full py-3 px-4 rounded-lg border border-slate-200 hover:border-primary hover:bg-primary/5 flex items-center gap-3 transition-all group">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-primary group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">mail</span>
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-slate-900 group-hover:text-primary">Daftar dengan Email</p>
                                <p className="text-xs text-slate-500">Gunakan alamat email aktif</p>
                            </div>
                            <span className="material-symbols-outlined ml-auto text-slate-400">chevron_right</span>
                        </button>
                        <button onClick={() => setRegisterMethod("phone")} className="w-full py-3 px-4 rounded-lg border border-slate-200 hover:border-green-500 hover:bg-green-50 flex items-center gap-3 transition-all group">
                            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 group-hover:bg-green-500 group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">chat</span>
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-slate-900 group-hover:text-green-600">Daftar dengan WhatsApp</p>
                                <p className="text-xs text-slate-500">Gunakan nomor HP aktif</p>
                            </div>
                            <span className="material-symbols-outlined ml-auto text-slate-400">chevron_right</span>
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleRegister} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                        <button type="button" onClick={() => setRegisterMethod(null)} className="text-xs text-slate-500 hover:text-primary flex items-center gap-1 mb-2">
                            <span className="material-symbols-outlined text-[14px]">arrow_back</span> Kembali
                        </button>
                        
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nama Lengkap</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} required autoComplete="name" className="input-field w-full px-4 py-2 border rounded-lg" placeholder="Nama Anda" />
                        </div>

                        {registerMethod === "email" ? (
                             <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} required autoComplete="email" className="input-field w-full px-4 py-2 border rounded-lg" placeholder="email@contoh.com" />
                            </div>
                        ) : (
                             <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nomor WhatsApp</label>
                                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required autoComplete="tel" className="input-field w-full px-4 py-2 border rounded-lg" placeholder="08123456789" />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                            <input type="password" name="password" value={formData.password} onChange={handleChange} required minLength={6} autoComplete="new-password" className="input-field w-full px-4 py-2 border rounded-lg" placeholder="Min. 6 karakter" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Konfirmasi Password</label>
                            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required autoComplete="new-password" className="input-field w-full px-4 py-2 border rounded-lg" placeholder="Ulangi Password" />
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full py-3 rounded-lg bg-primary text-white font-bold hover:bg-primary-dark">
                            {loading ? "Mendaftar..." : "Daftar Sekarang"}
                        </button>
                    </form>
                )}
            </>
          ) : mode === "verify" ? (
            // Verify Mode
            <>
             {/* Verify Mode */}
             <form onSubmit={handleVerify} className="space-y-6 text-center">
                <div>
                   <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4">sms</span>
                   <p className="text-slate-600 dark:text-slate-300 mb-4">
                       Kode OTP telah dikirim ke <br/>
                       <strong>{activeIdentifier}</strong>
                   </p>
                   <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="text-center text-3xl tracking-[0.5em] font-mono w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-primary outline-none"
                        placeholder="000000"
                        autoFocus
                   />

                </div>
                <button type="submit" disabled={loading || otp.length < 6} className="w-full py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark disabled:opacity-50">
                    {loading ? "Memverifikasi..." : "Verifikasi Akun"}
                </button>
             </form>
             </>
          ) : (
            // Success Mode (New)
            <div className="text-center py-6 animate-in zoom-in-95 duration-200">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-5xl">check_circle</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Verifikasi Berhasil!</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-6">
                    Akun Anda telah aktif. Silakan masuk untuk melanjutkan.
                </p>
                <button 
                    onClick={() => { setMode("login"); }}
                    className="btn-primary w-full py-3"
                >
                    Masuk ke Akun
                </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
