import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { get } from "@vercel/blob";
import { connectToDatabase } from "@/lib/mongodb";
import Announcement from "@/lib/models/Announcement";
import Document from "@/lib/models/Document";
import { hasApprovedResidentAccess } from "@/lib/registration";
import { isAdmin } from "@/lib/isAdmin";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const admin = await isAdmin(userId);
  if (!admin && !(await hasApprovedResidentAccess(userId))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await params;
  await connectToDatabase();
  const announcement = await Announcement.findById(id).select("pdfDocumentId status").lean();
  if (!announcement?.pdfDocumentId || (!admin && announcement.status === "archived")) {
    return NextResponse.json({ error: "PDF not found" }, { status: 404 });
  }

  const document = await Document.findById(announcement.pdfDocumentId).lean();
  if (!document || !document.title.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "PDF not found" }, { status: 404 });
  }

  const result = await get(document.fileUrl, { access: "private" });
  if (!result || result.statusCode !== 200) {
    return NextResponse.json({ error: "PDF not found" }, { status: 404 });
  }

  const safeName = document.title.replace(/[^\w.\- ]/g, "_");
  return new NextResponse(result.stream, {
    headers: {
      "Content-Type": "application/pdf",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Cache-Control": "private, no-cache",
    },
  });
}
