import { NextResponse } from "next/server";

export async function GET() {
  const response = NextResponse.redirect(new URL("/", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"));
  
  // Clear all auth cookies
  response.cookies.delete("admin_token");
  response.cookies.delete("user_token");
  
  return response;
}
