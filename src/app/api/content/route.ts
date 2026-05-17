import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Get all site content (public)
export async function GET() {
  try {
    const contents = await prisma.siteContent.findMany();
    
    // Convert to key-value object
    const contentMap: Record<string, any> = {};
    contents.forEach((content) => {
      if (content.type === "JSON") {
        try {
          contentMap[content.key] = JSON.parse(content.value);
        } catch {
          contentMap[content.key] = content.value;
        }
      } else {
        contentMap[content.key] = content.value;
      }
    });

    return NextResponse.json({
      success: true,
      data: contentMap,
    });
  } catch (error: any) {
    console.error("Get Content Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
