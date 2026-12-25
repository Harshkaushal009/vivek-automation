import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { generateId, sanitizeFileName } from "@/lib/utils";
import { supaDb } from "@/lib/supabaseDb";
import type { DocumentRecord } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const docs = await supaDb.getDocuments();
  return NextResponse.json({ docs });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const category = String(formData.get("category") || "Core System").trim();
    const version = String(formData.get("version") || "v1.0").trim();
    const changelog = String(formData.get("changelog") || "").trim();
    const isActive = String(formData.get("isActive") || "true") !== "false";
    const replacePrevious =
      String(formData.get("replacePrevious") || "true") === "true";

    if (!title) {
      return NextResponse.json({ error: "Title is required." }, { status: 400 });
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please select a file to upload." },
        { status: 400 }
      );
    }

    const safeOriginal = sanitizeFileName(file.name || "document.bin");
    const storedFileName = `${Date.now()}-${safeOriginal}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    await supaDb.archivePreviousVersions(title, replacePrevious);

    const now = new Date().toISOString();
    const newDoc: DocumentRecord = {
      id: generateId("doc"),
      title,
      description,
      category,
      version,
      changelog: changelog || `Uploaded ${version}`,
      storedFileName,
      originalFileName: file.name || safeOriginal,
      fileSize: file.size,
      mimeType: file.type || "application/octet-stream",
      isLatest: true,
      isActive,
      uploadedBy: user.id,
      createdAt: now,
      updatedAt: now,
    };

    const created = await supaDb.createDocument(newDoc, buffer);
    return NextResponse.json({ doc: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Upload failed." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const id = String(body.id || "");
    const updated = await supaDb.updateDocument(id, {
      isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
      title:
        typeof body.title === "string" && body.title.trim()
          ? body.title.trim()
          : undefined,
      description:
        typeof body.description === "string"
          ? body.description.trim()
          : undefined,
      version:
        typeof body.version === "string" && body.version.trim()
          ? body.version.trim()
          : undefined,
      changelog:
        typeof body.changelog === "string" ? body.changelog.trim() : undefined,
      category:
        typeof body.category === "string" && body.category.trim()
          ? body.category.trim()
          : undefined,
    });
    return NextResponse.json({ doc: updated });
  } catch {
    return NextResponse.json({ error: "Update failed." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing document id." }, { status: 400 });
  }

  const removed = await supaDb.deleteDocument(id);
  if (!removed) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
