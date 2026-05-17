import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import LandingClient from "@/components/LandingClient";

interface SiteContent {
  hero_title?: string;
  hero_subtitle?: string;
  hero_cta?: string;
  services?: { icon: string; title: string; desc: string }[];
  testimonials?: { name: string; university: string; text: string; rating: number }[];
}

async function getContent(): Promise<SiteContent> {
  try {
    const contents = await prisma.siteContent.findMany();
    const contentMap: SiteContent = {};
    
    contents.forEach((c) => {
      if (c.type === "JSON") {
        try {
          (contentMap as any)[c.key] = JSON.parse(c.value);
        } catch {
          (contentMap as any)[c.key] = c.value;
        }
      } else {
        (contentMap as any)[c.key] = c.value;
      }
    });
    
    return contentMap;
  } catch {
    return {};
  }
}

async function checkUserSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get("user_token")?.value;
  
  if (!token) return false;
  
  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString());
    return payload.type === "user" && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export default async function Home() {
  const dbContent = await getContent();
  const isLoggedIn = await checkUserSession();
  
  if (isLoggedIn) {
    redirect("/dashboard");
  }

  // Default values
  const content = {
    heroTitle: dbContent.hero_title || "Tugas & Skripsi Bikin Stres? Kami Bantu Sampai Beres.",
    heroSubtitle: dbContent.hero_subtitle || "Pendampingan tugas, pembuatan aplikasi web skripsi, sistem informasi, dan revisi akademik. Dijamin aman, dosen-friendly, dan bebas drama.",
    heroCta: dbContent.hero_cta || "Konsultasi Gratis Sekarang",
    services: dbContent.services || [
      { icon: "language", title: "Web Skripsi & Sistem Informasi", desc: "Pembuatan full aplikasi web (PHP, Laravel, React, Node) mulai dari database hingga deploy ke hosting." },
      { icon: "terminal", title: "Coding Assignment Help", desc: "Bantuan pengerjaan tugas coding harian untuk bahasa C++, Java, Python, dan algoritma dasar." },
      { icon: "menu_book", title: "Skripsi & Proposal Mentoring", desc: "Bimbingan intensif penulisan bab 1-5, review jurnal, dan penyusunan proposal yang solid." },
      { icon: "bug_report", title: "Debugging & Error Fix", desc: "Aplikasi error H-1 sidang? Tenang, kami bantu fix bug logic maupun syntax error dengan cepat." },
      { icon: "co_present", title: "Sidang Preparation", desc: "Simulasi tanya jawab sidang, tips menjawab dosen killer, dan persiapan slide presentasi." },
    ],
    testimonials: dbContent.testimonials || [
      { name: "Ahmad Fauzan", university: "Universitas Indonesia", text: "Sangat membantu! Skripsi saya ACC dalam 2 bulan berkat bimbingan intensif dari tim.", rating: 5 },
      { name: "Dewi Lestari", university: "ITB", text: "Aplikasi skripsi dibuat dengan sangat profesional. Source code rapi dan dokumentasi lengkap.", rating: 5 },
      { name: "Budi Santoso", university: "UGM", text: "Awalnya ragu, tapi hasilnya memuaskan. Dosen pembimbing langsung ACC tanpa revisi besar!", rating: 5 },
    ],
  };

  return <LandingClient content={content} isLoggedIn={isLoggedIn} />;
}
