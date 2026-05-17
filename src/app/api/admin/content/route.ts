import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

async function verifyAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  
  if (!token) return null;
  
  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString());
    if (payload.type !== "admin" || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// GET - Get all content (admin)
export async function GET() {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contents = await prisma.siteContent.findMany({
      orderBy: { key: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: contents,
    });
  } catch (error: any) {
    console.error("Admin Get Content Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// PUT - Update content
export async function PUT(req: NextRequest) {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { key, value, type } = body;

    if (!key || !value) {
      return NextResponse.json(
        { error: "Key dan value wajib diisi" },
        { status: 400 }
      );
    }

    const content = await prisma.siteContent.upsert({
      where: { key },
      update: { 
        value: typeof value === "string" ? value : JSON.stringify(value),
        type: type || "TEXT",
      },
      create: {
        key,
        value: typeof value === "string" ? value : JSON.stringify(value),
        type: type || "TEXT",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Konten berhasil diupdate",
      data: content,
    });
  } catch (error: any) {
    console.error("Update Content Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
