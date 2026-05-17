import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth-helper";

// GET: Fetch all transactions to populate the Kanban Board
export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const transactions = await prisma.transaction.findMany({
      where: {
        status: "PAID", // Only showing paid orders for work tracking
      },
      select: {
        id: true,
        orderId: true,
        customerName: true,
        customerWhatsapp: true,
        workStatus: true,
        // packageName removed, we use relation below
        package: {
            select: {
                name: true
            }
        },
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ success: true, data: transactions });
  } catch (error) {
    console.error("Kanban Fetch Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PUT: Update the WorkStatus of a transaction
export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, workStatus } = await req.json();

    if (!id || !workStatus) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: { workStatus },
    });

    return NextResponse.json({ success: true, data: updatedTransaction });
  } catch (error) {
    console.error("Kanban Update Error:", error);
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}

// POST: Create a new manual task (Transaction)
export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { customerName, customerWhatsapp, taskTitle } = body;

    const newTransaction = await prisma.transaction.create({
      data: {
        orderId: `MAN-${Date.now().toString().slice(-6)}`, // Manual Order ID
        customerName: customerName || "Manual Task",
        customerWhatsapp: customerWhatsapp || "-",
        amount: 0, // Manual task might not have tracked amount
        status: "PAID", // Auto-mark as paid/active for kanban
        workStatus: "QUEUED",
        customerNotes: taskTitle, // Using notes as task title/desc
      },
    });

    return NextResponse.json({ success: true, data: newTransaction });
  } catch (error) {
    console.error("Kanban Create Error:", error);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}

// DELETE: Remove a task
export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing ID" }, { status: 400 });
    }

    await prisma.transaction.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Task deleted" });
  } catch (error) {
    console.error("Kanban Delete Error:", error);
    return NextResponse.json({ error: "Failed to delete task" }, { status: 500 });
  }
}
