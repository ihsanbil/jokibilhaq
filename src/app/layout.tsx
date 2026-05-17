import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ChatWidget from "@/components/ChatWidget";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Jasa Bimbingan Skripsi & Tugas IT - Solusi Mahasiswa",
  description: "Pendampingan tugas, pembuatan aplikasi web skripsi, sistem informasi, dan revisi akademik.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
      </head>
      <body
        className={`${inter.variable} antialiased bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display`}
        suppressHydrationWarning={true}
      >
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
