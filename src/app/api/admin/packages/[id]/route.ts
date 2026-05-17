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

// GET - Get single package
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const pkg = await prisma.package.findUnique({
      where: { id },
    });

    if (!pkg) {
      return NextResponse.json({ error: "Paket tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...pkg,
        features: JSON.parse(pkg.features || "[]"),
      },
    });
  } catch (error: any) {
    console.error("Get Package Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// PUT - Update package
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  try {
    const { name, description, price, dpPercentage, isActive, isBestSeller, features, imageUrl } = body;

    const pkg = await prisma.package.update({
      where: { id },
      data: {
        name,
        description,
        price: parseInt(price),
        dpPercentage: parseInt(dpPercentage) || 50,
        isActive,
        isBestSeller,
        features: JSON.stringify(features || []),
        imageUrl,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Paket berhasil diupdate",
      data: pkg,
    });
  } catch (error: any) {
    console.error("Update Package Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete package
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    await prisma.package.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Paket berhasil dihapus",
    });
  } catch (error: any) {
    console.error("Delete Package Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
