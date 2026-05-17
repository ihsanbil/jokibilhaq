import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import DashboardShell from "@/components/dashboard/DashboardShell";

async function getUserSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("user_token")?.value;
  
  if (!token) return null;
  
  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString());
    if (payload.type !== "user" || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getUserSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <DashboardShell session={session}>
        {children}
    </DashboardShell>
  );
}
