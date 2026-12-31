import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/mongodb";
import AdminTask, { type AdminTaskPriority, type AdminTaskStatus } from "@/lib/models/AdminTask";
import { isAdmin } from "@/lib/isAdmin";

const priorities = ["low", "normal", "high"] as const;
const statuses = ["todo", "in-progress", "done"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPriority(value: unknown): value is AdminTaskPriority {
  return priorities.some((priority) => priority === value);
}

function isStatus(value: unknown): value is AdminTaskStatus {
  return statuses.some((status) => status === value);
}

function parseDueDate(value: unknown): Date | null | undefined {
  if (value === null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00.000Z`);
  return date.toISOString().slice(0, 10) === value ? date : undefined;
}

async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isAdmin(userId))) return NextResponse.json({ error: "Admins only" }, { status: 403 });
  return null;
}

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  await connectToDatabase();
  const tasks = await AdminTask.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ tasks });
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (!isRecord(body)) return NextResponse.json({ error: "Invalid task details" }, { status: 400 });

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const dueDate = body.dueDate === undefined ? null : parseDueDate(body.dueDate);
  const priority = body.priority === undefined ? "normal" : body.priority;
  if (!title || title.length > 160) {
    return NextResponse.json({ error: "Enter a task title up to 160 characters" }, { status: 400 });
  }
  if (description.length > 2000) {
    return NextResponse.json({ error: "Task details must be 2000 characters or fewer" }, { status: 400 });
  }
  if (dueDate === undefined) return NextResponse.json({ error: "Enter a valid due date" }, { status: 400 });
  if (!isPriority(priority)) {
    return NextResponse.json({ error: "Choose a valid priority" }, { status: 400 });
  }

  await connectToDatabase();
  const task = await AdminTask.create({ title, description, dueDate, priority });
  return NextResponse.json({ task }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (
    !isRecord(body) ||
    typeof body.id !== "string" ||
    !mongoose.isObjectIdOrHexString(body.id)
  ) {
    return NextResponse.json({ error: "A valid task id is required" }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if ("title" in body) {
    if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 160) {
      return NextResponse.json({ error: "Enter a task title up to 160 characters" }, { status: 400 });
    }
    updates.title = body.title.trim();
  }
  if ("description" in body) {
    if (typeof body.description !== "string" || body.description.trim().length > 2000) {
      return NextResponse.json({ error: "Task details must be 2000 characters or fewer" }, { status: 400 });
    }
    updates.description = body.description.trim();
  }
  if ("dueDate" in body) {
    const dueDate = parseDueDate(body.dueDate);
    if (dueDate === undefined) return NextResponse.json({ error: "Enter a valid due date" }, { status: 400 });
    updates.dueDate = dueDate;
  }
  if ("priority" in body) {
    if (!isPriority(body.priority)) {
      return NextResponse.json({ error: "Choose a valid priority" }, { status: 400 });
    }
    updates.priority = body.priority;
  }
  if ("status" in body) {
    if (!isStatus(body.status)) {
      return NextResponse.json({ error: "Choose a valid status" }, { status: 400 });
    }
    updates.status = body.status;
  }
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Include at least one task field to update" }, { status: 400 });
  }

  await connectToDatabase();
  const task = await AdminTask.findByIdAndUpdate(body.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  return NextResponse.json({ task });
}

export async function DELETE(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const id = request.nextUrl.searchParams.get("id");
  if (!id || !mongoose.isObjectIdOrHexString(id)) {
    return NextResponse.json({ error: "A valid task id is required" }, { status: 400 });
  }

  await connectToDatabase();
  const task = await AdminTask.findByIdAndDelete(id);
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
