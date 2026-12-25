"use client";

import { useState } from "react";
import {
  Download,
  Eye,
  EyeOff,
  FileUp,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { formatBytes } from "@/lib/payments";
import { ConfirmModal } from "@/components/portal/ConfirmModal";
import type { DocumentRecord } from "@/lib/types";

export function DocsManager({
  initialDocs,
}: {
  initialDocs: DocumentRecord[];
}) {
  const [docs, setDocs] = useState<DocumentRecord[]>(initialDocs);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Core System");
  const [version, setVersion] = useState("v1.1");
  const [changelog, setChangelog] = useState("");
  const [replacePrevious, setReplacePrevious] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function refresh() {
    const res = await fetch("/api/admin/docs");
    if (res.ok) {
      const data = await res.json();
      setDocs(data.docs);
    }
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setStatusMsg("Please select a file first.");
      return;
    }
    setUploading(true);
    setStatusMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", title);
      fd.append("description", description);
      fd.append("category", category);
      fd.append("version", version);
      fd.append("changelog", changelog);
      fd.append("replacePrevious", String(replacePrevious));
      fd.append("isActive", "true");

      const res = await fetch("/api/admin/docs", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || "Upload failed.");
        return;
      }

      setTitle("");
      setDescription("");
      setVersion("v1.2");
      setChangelog("");
      setFile(null);
      setStatusMsg("Uploaded to private Supabase Storage (package-docs) and pushed live to users!");
      await refresh();
    } catch {
      setStatusMsg("Network error during upload.");
    } finally {
      setUploading(false);
    }
  }

  async function toggleActive(doc: DocumentRecord) {
    await fetch("/api/admin/docs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: doc.id, isActive: !doc.isActive }),
    });
    await refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/admin/docs?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      await refresh();
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Docs &amp; Package Uploads
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          All uploaded files are saved directly in the private Supabase Storage bucket{" "}
          <code className="font-mono text-[#00D084]">package-docs</code>.
          Approved users immediately see the latest version in{" "}
          <code className="font-mono text-[#FDA256]">/dashboard</code>.
        </p>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="card-glass rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-lg font-bold flex items-center gap-2">
          <FileUp className="w-5 h-5 text-[#FF6225]" />
          Upload New Document or Version Update
        </h2>

        {statusMsg && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs text-emerald-300">
            {statusMsg}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Title * (use same title to publish a new version)
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="AI Reel System — Complete Setup Guide"
              className="w-full rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
              >
                <option>Core System</option>
                <option>Bonuses</option>
                <option>Setup Guide</option>
                <option>Templates</option>
                <option>Updates</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Version *
              </label>
              <input
                required
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v1.1"
                className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-[#FF6225]"
              />
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Description
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary shown to buyers"
              className="w-full rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Update Note / Changelog
            </label>
            <input
              value={changelog}
              onChange={(e) => setChangelog(e.target.value)}
              placeholder="What changed in this version?"
              className="w-full rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div className="space-y-2">
            <input
              required
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-white/20"
            />
            <label className="flex items-center gap-2 text-xs text-zinc-400">
              <input
                type="checkbox"
                checked={replacePrevious}
                onChange={(e) => setReplacePrevious(e.target.checked)}
                className="accent-[#FF6225]"
              />
              Hide previous version with the same title so users only download the latest
            </label>
          </div>
          <button
            type="submit"
            disabled={uploading}
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white font-bold text-sm px-6 py-3 disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileUp className="w-4 h-4" />
            )}
            Upload &amp; Publish
          </button>
        </div>
      </form>

      {/* Docs Table */}
      <div className="card-glass rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-white/10 text-zinc-400 bg-white/[0.02]">
            <tr>
              <th className="p-4">Document</th>
              <th className="p-4">Version</th>
              <th className="p-4">File</th>
              <th className="p-4">Visibility</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {docs.map((doc) => (
              <tr key={doc.id}>
                <td className="p-4">
                  <div className="font-bold text-white flex items-center gap-2">
                    {doc.title}
                    {doc.isLatest && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#00D084] text-black text-[9px] font-extrabold px-2 py-0.5">
                        <Sparkles className="w-2.5 h-2.5" /> LATEST
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {doc.category} · {doc.changelog}
                  </div>
                </td>
                <td className="p-4 font-mono text-xs text-[#FDA256]">
                  {doc.version}
                </td>
                <td className="p-4 font-mono text-[11px] text-zinc-400">
                  <div>{doc.originalFileName}</div>
                  <div>{formatBytes(doc.fileSize)}</div>
                </td>
                <td className="p-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      doc.isActive
                        ? "bg-emerald-500/20 text-[#00D084]"
                        : "bg-zinc-700/50 text-zinc-400"
                    }`}
                  >
                    {doc.isActive ? "Active" : "Hidden"}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-2">
                    <a
                      href={`/api/downloads/${doc.id}`}
                      title="Download file"
                      className="p-2 rounded-lg border border-white/10 hover:bg-white/10 text-zinc-200"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleActive(doc)}
                      title={doc.isActive ? "Hide from users" : "Show to users"}
                      className="p-2 rounded-lg border border-white/10 hover:bg-white/10 text-zinc-200"
                    >
                      {doc.isActive ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(doc)}
                      title="Delete file"
                      className="p-2 rounded-lg border border-red-500/30 hover:bg-red-500/15 text-red-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this document?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" (${deleteTarget.version}) from Supabase PostgreSQL and private Storage bucket package-docs? This cannot be undone.`
            : ""
        }
        confirmLabel="Yes, Delete"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
