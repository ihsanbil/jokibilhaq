import { NextRequest, NextResponse } from "next/server";
import { createPaymentRequest } from "@/lib/veripay";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, amount, fullname, whatsapp, notes, paymentMethod, packageId } = body;

    // Validate inputs
    if (!orderId || !amount || !fullname || !whatsapp) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 0. Fetch Package to determine Total Amount
    let totalAmount = Number(amount);
    if (packageId) {
        const pkg = await prisma.package.findUnique({ where: { id: packageId } });
        if (pkg) totalAmount = pkg.price;
    }

    // 1. Save Transaction to Database (PENDING)
    const transaction = await prisma.transaction.create({
      data: {
        orderId,
        amount: Number(amount), // DP Amount
        totalAmount: totalAmount, // Full Price
        paidAmount: 0,
        paymentStage: "DEPOSIT",
        customerName: fullname,
        customerWhatsapp: whatsapp,
        customerNotes: notes,
        paymentMethod: paymentMethod,
        packageId: packageId || null,
        status: "PENDING",
      },
    });

    const description = `DP Bimbingan Skripsi - ${fullname}`;
    const customer = {
        name: fullname,
        phone: whatsapp
    };

    // 2. Call Veripay API (Use suffix -DP for uniqueness)
    const paymentOrderId = `${orderId}-DP`;
    const response = await createPaymentRequest(
        paymentOrderId, 
        Number(amount), 
        description,
        customer
    );

    // 3. Update Transaction with Payment URL if available
    if (response && response.success) {
       // Veripay returns: { success: true, data: { payment_url: "..." } }
       const paymentUrl = response.data?.payment_url; 
       const transactionRef = response.data?.transaction_ref;
       
       console.log("Payment URL from Veripay:", paymentUrl);
       
       if (paymentUrl) {
           await prisma.transaction.update({
               where: { id: transaction.id },
               data: { 
                   paymentUrl: paymentUrl, 
                   veripayReference: transactionRef 
               }
           });
       }

       return NextResponse.json({ 
           success: true,
           paymentUrl: paymentUrl,
           transactionRef: transactionRef,
           orderId: orderId
       });
    }

    return NextResponse.json({ error: "Failed to create payment" }, { status: 500 });
  } catch (error: any) {
    console.error("Payment API Critical Error:", error);
    // Log specific details if available
    if (error.response) {
        console.error("Veripay Response Data:", error.response.data);
        console.error("Veripay Response Status:", error.response.status);
    }
    if (error.code === 'P2002') {
        console.error("Prisma Unique Constraint Violation:", error.meta);
    }
    
    // Pass through the status code from Veripay if available
    const status = error.response?.status || 500;
    return NextResponse.json(
      { error: "Payment Failed", details: error.response?.data || error.message },
      { status: status }
    );
  }
}
