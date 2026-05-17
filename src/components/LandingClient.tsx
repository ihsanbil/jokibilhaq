"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthModal from "@/components/AuthModal";

interface LandingClientProps {
  content: {
    heroTitle: string;
    heroSubtitle: string;
    heroCta: string;
    services: { icon: string; title: string; desc: string }[];
    testimonials: { name: string; university: string; text: string; rating: number }[];
  };
  isLoggedIn: boolean;
}

export default function LandingClient({ content, isLoggedIn }: LandingClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const authParam = searchParams.get("auth");
    if (authParam === "login" || authParam === "register") {
      setAuthMode(authParam);
      setShowAuthModal(true);
    }
  }, [searchParams]);

  const handleCtaClick = () => {
    if (!isLoggedIn) {
      setShowAuthModal(true);
    } else {
      router.push('/checkout');
    }
    setIsMobileMenuOpen(false);
  };

  const navLinks = [
    { label: "Layanan", href: "#layanan" },
    { label: "Testimoni", href: "#testimoni" },
  ];

  return (
    <>
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => {
            setShowAuthModal(false);
            // Optional: clear params on close to prevent reopening on refresh
            // router.replace("/", { scroll: false }); 
        }}
        redirectTo="/checkout"
        initialMode={authMode}
      />

      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md dark:bg-slate-900/90 dark:border-slate-800">
        <div className="layout-container flex justify-center">
          <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
                  <span className="material-symbols-outlined text-2xl">school</span>
                </div>
                <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Joki Bilhaq
                </span>
              </div>

              {/* Desktop Menu */}
              <div className="hidden md:flex flex-1 justify-end items-center gap-8">
                <div className="flex items-center gap-6">
                  {navLinks.map(link => (
                    <Link key={link.href} href={link.href} className="text-sm font-medium text-slate-600 hover:text-primary transition-colors dark:text-slate-300">
                      {link.label}
                    </Link>
                  ))}
                  {isLoggedIn ? (
                    <Link href="/dashboard" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors dark:text-slate-300">
                      Dashboard
                    </Link>
                  ) : (
                    <button 
                      onClick={() => setShowAuthModal(true)}
                      className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary transition-colors dark:text-slate-300 cursor-pointer relative z-50 ml-2"
                    >
                      <span className="material-symbols-outlined text-[20px]">login</span>
                      Login
                    </button>
                  )}
                </div>
                <button
                  onClick={handleCtaClick}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-primary-dark cursor-pointer relative z-50"
                >
                  Pesan Sekarang
                </button>
              </div>

              {/* Mobile Menu Button */}
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <span className="material-symbols-outlined text-2xl">
                  {isMobileMenuOpen ? 'close' : 'menu'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-in slide-in-from-top-4 duration-200 absolute w-full left-0 shadow-xl">
             <div className="p-4 space-y-4 flex flex-col">
                {navLinks.map(link => (
                  <Link 
                    key={link.href} 
                    href={link.href} 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-base font-medium text-slate-600 dark:text-slate-300 hover:text-primary py-2 border-b border-slate-50 dark:border-slate-800"
                  >
                    {link.label}
                  </Link>
                ))}
                
                {isLoggedIn ? (
                  <Link 
                    href="/dashboard" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-base font-medium text-slate-600 dark:text-slate-300 hover:text-primary py-2 border-b border-slate-50 dark:border-slate-800"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <button 
                    onClick={() => { setShowAuthModal(true); setIsMobileMenuOpen(false); }}
                    className="flex items-center gap-2 w-full text-left text-base font-medium text-slate-600 dark:text-slate-300 hover:text-primary py-2 border-b border-slate-50 dark:border-slate-800"
                  >
                    <span className="material-symbols-outlined text-[20px]">login</span>
                    Login Member
                  </button>
                )}

                <button
                  onClick={handleCtaClick}
                  className="w-full inline-flex h-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary-dark mt-2"
                >
                  Pesan Sekarang
                </button>
             </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <header className="relative overflow-hidden bg-background-light dark:bg-background-dark pt-10 pb-16 md:pt-20 md:pb-24">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background-light to-background-light opacity-60 dark:to-background-dark"></div>
        <div className="layout-container flex justify-center">
          <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
              <div className="flex flex-col items-start gap-6 text-left">
                <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary ring-1 ring-inset ring-primary/20">
                  Solusi Akademik #1 di Indonesia
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl leading-[1.15]">
                  {content.heroTitle.includes("?") ? (
                    <>
                      {content.heroTitle.split("?")[0]}?{" "}
                      <span className="text-primary">{content.heroTitle.split("?")[1] || "Kami Bantu."}</span>
                    </>
                  ) : (
                    <span className="text-primary">{content.heroTitle}</span>
                  )}
                </h1>
                <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400 max-w-lg">
                  {content.heroSubtitle}
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    onClick={handleCtaClick}
                    className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-6 text-base font-bold text-white shadow-md shadow-primary/20 transition-all hover:bg-primary-dark hover:-translate-y-0.5 cursor-pointer"
                  >
                    {content.heroCta}
                  </button>
                  <Link
                    href="#layanan"
                    className="inline-flex h-12 items-center justify-center rounded-lg bg-slate-100 px-6 text-base font-bold text-slate-900 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-white"
                  >
                    Lihat Layanan
                  </Link>
                </div>
                <div className="flex items-center gap-4 pt-4 text-sm text-slate-500 dark:text-slate-400">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="relative size-8 rounded-full border-2 border-white bg-gradient-to-br from-primary to-secondary dark:border-slate-800 flex items-center justify-center text-white text-xs font-bold">
                        {i}
                      </div>
                    ))}
                  </div>
                  <span>Dipercaya oleh 500+ Mahasiswa</span>
                </div>
              </div>
              <div className="relative w-full">
                <div className="relative aspect-square w-full max-w-md mx-auto lg:max-w-none">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-primary/20 to-accent-emerald/20 rotate-3 transform"></div>
                  <div className="absolute inset-0 rounded-2xl bg-slate-100 shadow-2xl overflow-hidden transform -rotate-2 hover:rotate-0 transition-transform duration-500 dark:bg-slate-800">
                    <Image
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCU3oWGzWqwQSmd2-Mb2LXSQWx55G4E5H-MCAOM_dKQL1gaJjclYy_RQBZICkbAxswWEN20026gjCv6i3R55SCXVGX6UcMbbB-a5cQeevMzHaeIIC_tDALRphgSiQw131RG3B8vy_jVYgLW6Wh2_f9DXvCWqLR_UlamKa_S0Q5IwHau86F2xVTStHnTntvXfqA-Bb4YyglJrR9BOpfWRfZMztOM5jZNrKOdlYn2AD1vd20zhQr6MksYddoufZ3t9oKTPoiFfKGo3uq9"
                      alt="Students working together"
                      fill
                      priority
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Services Section */}
      <section className="bg-background-off dark:bg-slate-900/50 py-20" id="layanan">
        <div className="layout-container flex justify-center">
          <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl mb-4">
                Layanan Kami
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400">
                Apapun jurusan IT dan kebutuhan akademismu, kami punya solusinya.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {content.services.map((service, i) => (
                <div
                  key={i}
                  className="group relative flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/30 dark:bg-slate-800 dark:border-slate-700"
                >
                  <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-3xl">{service.icon}</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">{service.title}</h3>
                    <p className="text-slate-600 dark:text-slate-400">{service.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20" id="testimoni">
        <div className="layout-container flex justify-center">
          <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl mb-4">
                Apa Kata Mereka?
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400">
                Testimoni dari mahasiswa yang sudah terbantu oleh layanan kami.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {content.testimonials.map((testimonial, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:bg-slate-800 dark:border-slate-700"
                >
                  <div className="flex gap-1">
                    {[...Array(testimonial.rating)].map((_, j) => (
                      <span key={j} className="material-symbols-outlined text-amber-400 text-[20px]">star</span>
                    ))}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 italic">&ldquo;{testimonial.text}&rdquo;</p>
                  <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-700">
                    <p className="font-semibold text-slate-900 dark:text-white">{testimonial.name}</p>
                    <p className="text-sm text-slate-500">{testimonial.university}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto rounded-3xl bg-primary text-white overflow-hidden relative shadow-2xl">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/10 blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-white/10 blur-3xl"></div>
          <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 py-16 md:px-12">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-6">
              Siap Menyelesaikan Tugas Tanpa Drama?
            </h2>
            <p className="text-primary-100 text-lg max-w-2xl mb-8 opacity-90">
              Jangan biarkan deadline menghantuimu. Konsultasikan kebutuhan
              skripsi atau tugasmu sekarang juga. Gratis tanya-tanya!
            </p>
            <button
              onClick={handleCtaClick}
              className="inline-flex h-14 items-center justify-center rounded-xl bg-white text-primary px-8 text-lg font-bold shadow-lg transition-transform hover:scale-105 hover:bg-slate-50 cursor-pointer"
            >
              Mulai Konsultasi Sekarang
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
                <span className="material-symbols-outlined text-[20px]">school</span>
              </div>
              <span className="text-lg font-bold text-slate-900 dark:text-white">Joki Bilhaq</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
              {isLoggedIn ? (
                <>
                  <Link href="/dashboard" className="hover:text-primary">Dashboard</Link>
                  <Link href="/api/auth/logout" className="hover:text-primary">Logout</Link>
                </>
              ) : (
                <>
                  <button onClick={() => setShowAuthModal(true)} className="hover:text-primary">Login</button>
                  <button onClick={() => setShowAuthModal(true)} className="hover:text-primary">Daftar</button>
                </>
              )}
              <Link href="/admin/login" className="hover:text-primary">Admin</Link>
            </div>
            <p className="text-sm text-slate-500">
              © 2024 Joki Bilhaq. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
