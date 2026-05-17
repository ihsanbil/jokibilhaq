import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

// Helper to verify admin token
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

// GET - List all packages (admin, includes inactive)
export async function GET() {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const packages = await prisma.package.findMany({
      orderBy: { createdAt: "desc" },
    });

    const formattedPackages = packages.map((pkg) => ({
      ...pkg,
      features: JSON.parse(pkg.features || "[]"),
    }));

    return NextResponse.json({
      success: true,
      data: formattedPackages,
    });
  } catch (error: any) {
    console.error("Admin Get Packages Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// POST - Create new package
export async function POST(req: NextRequest) {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { name, description, price, dpPercentage, isActive, isBestSeller, features, imageUrl } = body;

    if (!name || !description || !price) {
      return NextResponse.json(
        { error: "Nama, deskripsi, dan harga wajib diisi" },
        { status: 400 }
      );
    }

    const pkg = await prisma.package.create({
      data: {
        name,
        description,
        price: parseInt(price),
        dpPercentage: parseInt(dpPercentage) || 50,
        isActive: isActive ?? true,
        isBestSeller: isBestSeller ?? false,
        features: JSON.stringify(features || []),
        imageUrl,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Paket berhasil dibuat",
      data: pkg,
    });
  } catch (error: any) {
    console.error("Create Package Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
