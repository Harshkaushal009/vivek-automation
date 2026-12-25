import { NextResponse } from "next/server";
import { getCurrentUser, userHasApprovedOrder } from "@/lib/auth";
import { supaDb } from "@/lib/supabaseDb";

export async function GET(
  _request: Request,
  context: { params: Promise<{ docId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please log in to download." },
      { status: 401 }
    );
  }

  const allowed = await userHasApprovedOrder(user);
  if (!allowed) {
    return NextResponse.json(
      { error: "Your order must be approved before downloading files." },
      { status: 403 }
    );
  }

  const { docId } = await context.params;
  const doc = await supaDb.getDocumentById(docId);
  if (!doc || (!doc.isActive && user.role !== "admin")) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  try {
    const fileBuffer = await supaDb.downloadFileBuffer(doc.storedFileName);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${doc.originalFileName.replace(/"/g, "")}"`,
        "Content-Length": String(fileBuffer.length),
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "File missing from Supabase private storage." },
      { status: 404 }
    );
  }
}
