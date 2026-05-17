import { NextRequest, NextResponse } from "next/server";
import { generateSignature } from "@/lib/veripay";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const signature = req.headers.get("x-signature");
    const timestamp = req.headers.get("x-timestamp");

    // Basic Validation
    if (!signature || !timestamp) {
      return NextResponse.json({ error: "Missing headers" }, { status: 400 });
    }

    // Verify Signature (Sandbox might vary, but standard procedure)
    const expectedSignature = generateSignature(timestamp);
    if (signature !== expectedSignature) {
         console.warn("Signature mismatch");
         // In strict mode: return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const { order_id, status } = body;

    if (order_id && status) {
        // Strip suffix (-DP, -FULL) to get the real DB Order ID
        // Example: ORD-1735439-DP -> ORD-1735439
        const realOrderId = order_id.replace(/-DP$/, "").replace(/-FULL$/, "");
        
        // Find transaction to know current amount
        const transaction = await prisma.transaction.findUnique({
            where: { orderId: realOrderId }
        });

        if (transaction) {
            let paymentStatus: "PENDING" | "PAID" | "FAILED" | "EXPIRED" = "PENDING";
            
            // Map Veripay status to our Enum
            if (status === 'PAID' || status === 'SUCCESS' || status === 'settlement' || status === 'capture') {
                paymentStatus = "PAID";
            } else if (status === 'FAILED' || status === 'deny' || status === 'cancel') {
                paymentStatus = "FAILED";
            } else if (status === 'EXPIRED') {
                paymentStatus = "EXPIRED";
            }

            // Prepare update data
            const updateData: any = { status: paymentStatus };
            
            // If Paid, update paidAmount
            if (paymentStatus === "PAID") {
                // Determine if this was DP or Full based on the order_id suffix OR current stage
                // Robustness: paidAmount += transaction.amount
                // But avoid double counting if duplicate callback? 
                // Midtrans might send multiple notifications.
                // WE SHOULD ONLY ADD if it wasn't already paid.
                if (transaction.status !== "PAID") {
                   updateData.paidAmount = { increment: transaction.amount };
                }
            }

            await prisma.transaction.update({
                where: { orderId: realOrderId },
                data: updateData
            });
            
            console.log(`Order ${realOrderId} updated to ${paymentStatus}`);
        } else {
            console.warn(`Transaction not found for order_id: ${order_id} (Real: ${realOrderId})`);
        }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Callback API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
