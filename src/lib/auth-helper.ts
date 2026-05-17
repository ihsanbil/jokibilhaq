import { cookies } from "next/headers";

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  
  if (!token) return null;
  
  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString());
    // Simple verification check
    if (payload.type !== "admin" || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
