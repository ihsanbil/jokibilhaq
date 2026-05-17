import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { cookies } from "next/headers";

function hashPassword(password: string): string {
    return crypto.createHash("sha256").update(password).digest("hex");
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("user_token")?.value;
    
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Verify session simple
    let sessionUser;
    try {
        sessionUser = JSON.parse(Buffer.from(token, "base64").toString());
    } catch {
       return NextResponse.json({ error: "Invalid Session" }, { status: 401 });
    }

    const { name, phone, newPassword } = await req.json();

    const updateData: any = { name, phone: phone || null };
    if (newPassword) {
        updateData.password = hashPassword(newPassword);
    }

    const updatedUser = await prisma.user.update({
        where: { id: sessionUser.id },
        data: updateData
    });

    const newSession = {
        ...sessionUser,
        name: updatedUser.name,
        // Don't store phone or sensitive data if not needed in session
    };
    
    // Update cookie to reflect new name if changed
    const newToken = Buffer.from(JSON.stringify(newSession)).toString("base64");
    // Note: We can't set cookie directly in response from here easily without response object manipulation or middleware, 
    // but in Next App Router we can use cookies().set() if it's a Server Action. 
    // Since this is an API route, we return success and client typically won't update session cookie automatically
    // unless we set it in response headers.
    
    // For simplicity in this demo, we won't refresh the full session cookie instantly 
    // but we will attempt to set it if we can. 
    
    const response = NextResponse.json({ success: true, message: "Profile updated" });
    response.cookies.set("user_token", newToken, { path: "/", maxAge: 60 * 60 * 24 * 7 }); // 7 days

    return response;

  } catch (error: any) {
    console.error("Update error:", error);
    // Handle specific prisma errors (e.g. phone duplicate)
    if (error.code === 'P2002') {
        return NextResponse.json({ error: "Nomor HP sudah digunakan oleh akun lain" }, { status: 400 });
    }
    return NextResponse.json({ error: "Gagal mengupdate profil" }, { status: 500 });
  }
}
