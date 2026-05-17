import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import SettingsForm from "@/components/dashboard/SettingsForm";

async function getUserSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("user_token")?.value;
  if (!token) return null;
  try {
    return JSON.parse(Buffer.from(token, "base64").toString());
  } catch {
    return null;
  }
}

export default async function SettingsPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  // Force fetch fresh data to ensure updates are reflected
  const user = await prisma.user.findUnique({
    where: { id: session.id },
  });

  if (!user) redirect("/login");

  return (
    <main className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="border-b border-slate-200 dark:border-slate-700 pb-5">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Pengaturan Akun</h1>
        <p className="text-slate-500 mt-1">Kelola informasi pribadi dan keamanan akun Anda.</p>
      </div>

      <SettingsForm user={user} />
    </main>
  );
}
