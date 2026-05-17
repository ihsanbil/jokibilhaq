import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - List all packages (public)
export async function GET() {
  try {
    const packages = await prisma.package.findMany({
      where: { isActive: true },
      orderBy: [
        { isBestSeller: "desc" },
        { createdAt: "desc" },
      ],
    });

    // Parse features JSON
    const formattedPackages = packages.map((pkg) => ({
      ...pkg,
      features: JSON.parse(pkg.features || "[]"),
    }));

    return NextResponse.json({
      success: true,
      data: formattedPackages,
    });
  } catch (error: any) {
    console.error("Get Packages Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
