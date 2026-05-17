import { NextResponse } from "next/server";
import { getMerchantBalance, requestWithdrawal } from "@/lib/veripay";
import { getAdminSession } from "@/lib/auth-helper";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const data = await getMerchantBalance();
    return NextResponse.json({ success: true, ...data });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to fetch balance" });
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { amount, bank_name, account_number } = body;
    
    if (!amount || !bank_name || !account_number) {
        return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await requestWithdrawal(amount, { bank: bank_name, number: account_number });
    return NextResponse.json({ success: true, data: result });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || "Withdrawal failed" }, { status: 500 });
  }
}
