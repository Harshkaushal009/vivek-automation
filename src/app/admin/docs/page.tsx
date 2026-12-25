import { supaDb } from "@/lib/supabaseDb";
import { DocsManager } from "@/components/admin/DocsManager";

export const dynamic = "force-dynamic";

export default async function AdminDocsPage() {
  const docs = await supaDb.getDocuments();
  return <DocsManager initialDocs={docs} />;
}
