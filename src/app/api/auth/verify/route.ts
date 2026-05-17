import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { email, phone, code } = await req.json();

    if ((!email && !phone) || !code) {
      return NextResponse.json({ error: "Identitas (Email/HP) dan kode wajib diisi" }, { status: 400 });
    }

    const whereClause = email 
        ? { email: email.toLowerCase() } 
        : { phone: phone };

    const user = await prisma.user.findUnique({
      where: whereClause,
    });

    if (!user) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    if (user.isVerified) {
        return NextResponse.json({ success: true, message: "Akun sudah terverifikasi" });
    }

    if (user.verificationCode !== code) {
      return NextResponse.json({ error: "Kode verifikasi salah" }, { status: 400 });
    }

    // Verify user
    await prisma.user.update({
      where: { id: user.id },
      data: { 
          isVerified: true,
          verificationCode: null // Clear code after usage
      },
    });

    return NextResponse.json({ success: true, message: "Verifikasi berhasil" });

  } catch (error) {
    console.error("Verification Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
