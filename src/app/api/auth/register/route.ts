import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { sendVerificationEmail } from "@/lib/mail";
import { sendWhatsAppOTP } from "@/lib/whatsapp";

function hashPassword(password: string): string {
  // Using email-agnostic hardcoded salt is better than nothing, but ideally use bcrypt.
  // For now preserving existing logic style to ensure login works without migrating users.
  // NOTE: In production, moving to bcrypt is recommended.
  return crypto.createHash('sha256').update(password).digest('hex');
}

function generateToken(payload: object): string {
  const data = JSON.stringify(payload);
  return Buffer.from(data).toString('base64');
}

export async function POST(req: NextRequest) {
  try {
    const { email, password, name, phone } = await req.json();

    if ((!email && !phone) || !password || !name) {
      return NextResponse.json(
        { error: "Nama, Password, dan Email/No. HP wajib diisi" },
        { status: 400 }
      );
    }

    // Check existing
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          email ? { email: email.toLowerCase() } : {},
          phone ? { phone: phone } : {}
        ]
      }
    });

    if (existingUser) {
        if (email && existingUser.email === email.toLowerCase()) {
            return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
        }
        if (phone && existingUser.phone === phone) {
            return NextResponse.json({ error: "No. HP sudah terdaftar" }, { status: 409 });
        }
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const identifier = email || phone;
    console.log(`[DEV OTP] for ${identifier}: ${otp}`); 

    // Create new user with Unverified status
    const user = await prisma.user.create({
      data: {
        email: email ? email.toLowerCase() : null,
        password: hashPassword(password),
        name,
        phone: phone || null,
        verificationCode: otp,
        isVerified: false
      },
    });

    // Send Verification Code
    if (email) {
       await sendVerificationEmail(email, otp);
    } else if (phone) {
       await sendWhatsAppOTP(phone, otp);
    }

    return NextResponse.json({
      success: true,
      message: "Registrasi berhasil. Kode verifikasi dikirim.",
      requireVerification: true,
      identifier: identifier, // Send back what allows checking
    });

  } catch (error: any) {
    console.error("Register Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
