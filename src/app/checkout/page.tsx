"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

interface Package {
  id: string;
  name: string;
  description: string;
  price: number;
  dpPercentage: number;
  isBestSeller: boolean;
  features: string[];
  imageUrl: string | null;
}

interface FormErrors {
  fullname?: string;
  whatsapp?: string;
  package?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formData, setFormData] = useState({
    fullname: "",
    whatsapp: "",
    notes: "",
    paymentMethod: "qris",
  });

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await axios.get("/api/packages");
        setPackages(response.data.data);
        const bestSeller = response.data.data.find((p: Package) => p.isBestSeller);
        setSelectedPackage(bestSeller || response.data.data[0] || null);
      } catch (error) {
        console.error("Error fetching packages:", error);
      }
    };
    fetchPackages();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear error on change
    if (errors[name as keyof FormErrors]) {
      setErrors({ ...errors, [name]: undefined });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validate name
    if (!formData.fullname.trim()) {
      newErrors.fullname = "Nama lengkap wajib diisi";
    } else if (formData.fullname.trim().length < 3) {
      newErrors.fullname = "Nama minimal 3 karakter";
    }

    // Validate WhatsApp
    if (!formData.whatsapp.trim()) {
      newErrors.whatsapp = "Nomor WhatsApp wajib diisi";
    } else if (!/^[0-9]{10,15}$/.test(formData.whatsapp.replace(/\D/g, ""))) {
      newErrors.whatsapp = "Format nomor WhatsApp tidak valid";
    }

    // Validate package selection
    if (!selectedPackage) {
      newErrors.package = "Pilih paket terlebih dahulu";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayment = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const orderId = `ORD-${Date.now()}`;
      const dpAmount = Math.round((selectedPackage!.price * selectedPackage!.dpPercentage) / 100);
      
      console.log("Creating payment with:", { orderId, dpAmount, packageId: selectedPackage!.id, ...formData });
      
      const response = await axios.post("/api/payment/create", {
        orderId,
        amount: dpAmount,
        packageId: selectedPackage!.id,
        ...formData,
      });

      console.log("API Response:", response.data);

      if (response.data.success && response.data.paymentUrl) {
        // Store order info for success page
        sessionStorage.setItem("lastOrder", JSON.stringify({
          orderId,
          customerName: formData.fullname,
          customerWhatsapp: formData.whatsapp,
          packageName: selectedPackage!.name,
          amount: dpAmount,
        }));
        console.log("Redirecting to:", response.data.paymentUrl);
        window.location.href = response.data.paymentUrl;
      } else {
        console.error("No paymentUrl in response:", response.data);
        alert(`Gagal mendapatkan link pembayaran. Response: ${JSON.stringify(response.data)}`);
      }
    } catch (error: any) {
      console.error("Payment failed:", error);
      const errorMessage =
        error.response?.data?.details ||
        error.response?.data?.error ||
        error.message ||
        "Terjadi kesalahan saat memproses pembayaran.";
      alert(`Gagal: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const getDpAmount = () => {
    if (!selectedPackage) return 0;
    return Math.round((selectedPackage.price * selectedPackage.dpPercentage) / 100);
  };

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-display text-text-primary-light dark:text-text-primary-dark antialiased">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border-light dark:border-border-dark bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <span className="material-symbols-outlined text-[20px]">school</span>
            </div>
            <h1 className="text-lg font-bold tracking-tight">Joki Bilhaq</h1>
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-100 dark:border-green-800">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              Encrypted 256-bit
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              Selesaikan Pesanan Anda
            </h2>
            <p className="mt-2 text-lg text-text-secondary-light dark:text-text-secondary-dark max-w-2xl">
              Pilih paket dan lengkapi formulir untuk melanjutkan pembayaran.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-7 space-y-6">
              {/* Package Selection */}
              <div className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-sm p-6">
                <div className="mb-5 flex items-center gap-2 border-b border-border-light dark:border-border-dark pb-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <span className="material-symbols-outlined text-[20px]">inventory_2</span>
                  </span>
                  <h3 className="text-lg font-bold">Pilih Paket</h3>
                </div>

                {errors.package && (
                  <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
                    {errors.package}
                  </div>
                )}

                <div className="space-y-3">
                  {packages.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <span className="material-symbols-outlined text-[48px] mb-2">hourglass_empty</span>
                      <p>Memuat paket...</p>
                    </div>
                  ) : (
                    packages.map((pkg) => (
                      <label
                        key={pkg.id}
                        className={`relative flex cursor-pointer rounded-xl border p-4 transition-all ${
                          selectedPackage?.id === pkg.id
                            ? "border-primary bg-primary/5 ring-2 ring-primary"
                            : "border-border-light dark:border-border-dark bg-white dark:bg-surface-dark/50 hover:border-primary"
                        }`}
                      >
                        <input
                          type="radio"
                          name="package"
                          value={pkg.id}
                          className="sr-only"
                          checked={selectedPackage?.id === pkg.id}
                          onChange={() => {
                            setSelectedPackage(pkg);
                            setErrors({ ...errors, package: undefined });
                          }}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            {pkg.isBestSeller && (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded">
                                Best Seller
                              </span>
                            )}
                            <span className="font-semibold">{pkg.name}</span>
                          </div>
                          <p className="mt-1 text-sm text-text-secondary-light dark:text-text-secondary-dark">
                            {pkg.description}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {pkg.features.slice(0, 3).map((feature, idx) => (
                              <span key={idx} className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                                <span className="material-symbols-outlined text-[14px] text-emerald-500">check_circle</span>
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-lg font-bold text-primary">Rp {pkg.price.toLocaleString("id-ID")}</p>
                          <p className="text-xs text-slate-500">DP {pkg.dpPercentage}%</p>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              </div>

              {/* Customer Information Form */}
              <div className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-sm p-6">
                <div className="mb-5 flex items-center gap-2 border-b border-border-light dark:border-border-dark pb-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <span className="material-symbols-outlined text-[20px]">person</span>
                  </span>
                  <h3 className="text-lg font-bold">Informasi Pelanggan</h3>
                </div>
                <div className="grid gap-5">
                  {/* Name Field */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium" htmlFor="fullname">
                      Nama Lengkap <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <span className="material-symbols-outlined text-slate-400 text-[20px]">badge</span>
                      </div>
                      <input
                        type="text"
                        name="fullname"
                        id="fullname"
                        value={formData.fullname}
                        onChange={handleChange}
                        className={`block w-full rounded-lg border-0 py-2.5 pl-10 ring-1 ring-inset ${
                          errors.fullname
                            ? "ring-red-500 focus:ring-red-500"
                            : "ring-border-light dark:ring-border-dark focus:ring-primary"
                        } placeholder:text-slate-400 focus:ring-2 focus:ring-inset sm:text-sm dark:bg-surface-dark bg-white`}
                        placeholder="Cth: Budi Santoso"
                      />
                    </div>
                    {errors.fullname && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">error</span>
                        {errors.fullname}
                      </p>
                    )}
                  </div>

                  {/* WhatsApp Field */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium" htmlFor="whatsapp">
                      Nomor WhatsApp <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <span className="text-slate-500 sm:text-sm">+62</span>
                      </div>
                      <input
                        type="tel"
                        name="whatsapp"
                        id="whatsapp"
                        value={formData.whatsapp}
                        onChange={handleChange}
                        className={`block w-full rounded-lg border-0 py-2.5 pl-12 ring-1 ring-inset ${
                          errors.whatsapp
                            ? "ring-red-500 focus:ring-red-500"
                            : "ring-border-light dark:ring-border-dark focus:ring-primary"
                        } placeholder:text-slate-400 focus:ring-2 focus:ring-inset sm:text-sm dark:bg-surface-dark bg-white`}
                        placeholder="812-3456-7890"
                      />
                    </div>
                    {errors.whatsapp && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">error</span>
                        {errors.whatsapp}
                      </p>
                    )}
                  </div>

                  {/* Notes Field */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium" htmlFor="notes">
                      Catatan Tambahan (Opsional)
                    </label>
                    <textarea
                      name="notes"
                      id="notes"
                      rows={3}
                      value={formData.notes}
                      onChange={handleChange}
                      className="block w-full rounded-lg border-0 py-2.5 ring-1 ring-inset ring-border-light dark:ring-border-dark placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm dark:bg-surface-dark bg-white resize-none"
                      placeholder="Tuliskan jurusan, topik skripsi, atau detail lainnya..."
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 space-y-6">
                <div className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-lg shadow-slate-200/50 dark:shadow-none p-6">
                  <div className="mb-5 flex items-center gap-2 border-b border-border-light dark:border-border-dark pb-4">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <span className="material-symbols-outlined text-[20px]">payments</span>
                    </span>
                    <h3 className="text-lg font-bold">Ringkasan Pembayaran</h3>
                  </div>

                  {selectedPackage && (
                    <div className="space-y-4 mb-6">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-text-secondary-light dark:text-text-secondary-dark">Paket</span>
                        <span className="font-medium">{selectedPackage.name}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-text-secondary-light dark:text-text-secondary-dark">Harga Paket</span>
                        <span className="font-medium">Rp {selectedPackage.price.toLocaleString("id-ID")}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-text-secondary-light dark:text-text-secondary-dark flex items-center gap-1">
                          Tipe Pembayaran
                          <span className="material-symbols-outlined text-[16px] cursor-help" title={`Pembayaran awal ${selectedPackage.dpPercentage}%`}>
                            info
                          </span>
                        </span>
                        <span className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-900/30 px-2 py-1 text-xs font-medium text-primary ring-1 ring-inset ring-blue-700/10 dark:ring-blue-700/30">
                          DP ({selectedPackage.dpPercentage}%)
                        </span>
                      </div>
                      <div className="my-4 border-t border-dashed border-border-light dark:border-border-dark"></div>
                      <div className="flex justify-between items-center">
                        <span className="text-base font-semibold">Total Bayar</span>
                        <span className="text-2xl font-black text-primary">
                          Rp {getDpAmount().toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Payment Method */}
                  <div className="space-y-3 mb-6">
                    <label
                      className={`relative flex cursor-pointer rounded-lg border p-4 shadow-sm transition-all ${
                        formData.paymentMethod === "qris"
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border-light dark:border-border-dark"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="qris"
                        className="sr-only"
                        checked={formData.paymentMethod === "qris"}
                        onChange={handleChange}
                      />
                      <span className="flex flex-1">
                        <span className="flex flex-col">
                          <span className="block text-sm font-medium">QRIS (Instant)</span>
                          <span className="mt-1 flex items-center text-xs text-text-secondary-light dark:text-text-secondary-dark">
                            Scan dengan GoPay, OVO, Dana
                          </span>
                        </span>
                      </span>
                      <span className="material-symbols-outlined text-primary text-[24px]">qr_code_scanner</span>
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={handlePayment}
                    disabled={loading || !selectedPackage}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-primary/30 hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
                  >
                    {loading ? (
                      <>
                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        Memproses...
                      </>
                    ) : (
                      <>
                        Bayar Sekarang
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                      </>
                    )}
                  </button>
                  <div className="mt-4 flex items-center justify-center gap-2 text-xs text-text-secondary-light dark:text-text-secondary-dark bg-slate-50 dark:bg-slate-800/50 py-2 rounded-lg">
                    <span className="material-symbols-outlined text-[16px] text-secondary">verified_user</span>
                    Pembayaran aman & terenkripsi
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
