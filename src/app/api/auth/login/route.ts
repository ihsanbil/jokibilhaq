import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function generateToken(payload: object): string {
  const data = JSON.stringify(payload);
  return Buffer.from(data).toString('base64');
}

export async function POST(req: NextRequest) {
  try {
    const { email, phone, password } = await req.json();

    if ((!email && !phone) || !password) {
      return NextResponse.json(
        { error: "Identitas (Email/HP) dan password wajib diisi" },
        { status: 400 }
      );
    }

    const whereClause = email 
        ? { email: email.toLowerCase() } 
        : { phone: phone };

    const user = await prisma.user.findUnique({
      where: whereClause,
    });

    if (!user) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan atau password salah" },
        { status: 401 }
      );
    }

    const hashedPassword = hashPassword(password);
    if (user.password !== hashedPassword) {
        return NextResponse.json(
          { error: "Akun tidak ditemukan atau password salah" },
          { status: 401 }
        );
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      type: 'user',
      exp: Date.now() + (24 * 60 * 60 * 1000),
    });

    const response = NextResponse.json({
      success: true,
      message: "Login berhasil",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });

    response.cookies.set('user_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error("User Login Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
