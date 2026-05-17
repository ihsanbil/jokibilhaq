import { NextRequest, NextResponse } from "next/server";
import { createPaymentRequest } from "@/lib/veripay";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId } = body;

    // Validate inputs
    if (!orderId) {
      return NextResponse.json({ error: "Order ID required" }, { status: 400 });
    }

    // Fetch transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id: orderId }
    });

    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    // Calculate remaining
    const remainingAmount = transaction.totalAmount - transaction.paidAmount;

    if (remainingAmount <= 0) {
        return NextResponse.json({ error: "Tagihan sudah lunas", success: false }, { status: 400 });
    }

    // Generate Payment for Remaining
    // Use suffix -FULL for payment gateway uniqueness
    // But check if we already have a pending settlement url? 
    // For simplicity, generate new one to ensure token is fresh.
    const paymentOrderId = `${transaction.orderId}-FULL-${Date.now().toString().slice(-4)}`; 
    const description = `Pelunasan Skripsi - ${transaction.customerName}`;
    const customer = {
        name: transaction.customerName,
        phone: transaction.customerWhatsapp
    };

    const response = await createPaymentRequest(
        paymentOrderId,
        remainingAmount,
        description,
        customer
    );

    if (response && response.success) {
       // Update transaction to reflect we are in Settlement stage
       await prisma.transaction.update({
           where: { id: transaction.id },
           data: {
               paymentUrl: response.data?.payment_url, // Update link to new settlement link
               paymentStage: "SETTLEMENT",
               // We DO NOT set status to PENDING if we want to keep tracking "Work Status". 
               // However, "status" enum is PaymentStatus (PENDING, PAID, FAILED).
               // If we set it to PENDING, it might confuse the dashboard into thinking the whole thing is pending.
               // But technically the *settlement* is pending.
               // Let's set it to PENDING so the user sees "Bayar" button logic in traditional flows, 
               // OR we handle "Settlement Pending" explicitly in UI.
               // For now, setting to PENDING is safest to trigger payment flow.
               status: "PENDING" 
           }
       });

       return NextResponse.json({
           success: true,
           paymentUrl: response.data?.payment_url
       });
    }

    return NextResponse.json({ error: "Gagal membuat link pembayaran" }, { status: 500 });

  } catch (error: any) {
    console.error("Settlement API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
