import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2.120.0/cors";
import { z } from "npm:zod@3";
import { requireRole, jsonResponse } from "../_shared/require-role.ts";

// Owner-requested repair of existing verification files only; never accept caller-supplied URLs or paths.
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const denied = await requireRole(req, ["admin"]);
    if (denied) return denied;
    if (req.method !== "POST") return jsonResponse({ error: "Faqat POST ruxsat etilgan" }, 405);
    const parsed = z.object({}).strict().safeParse(await req.json().catch(() => null));
    if (!parsed.success) return jsonResponse({ error: "So'rov noto'g'ri" }, 400);
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: rows, error } = await client.from("seller_verifications").select("id,user_id,document_url")
      .like("document_url", "%/storage/v1/object/public/product-images/%");
    if (error) throw error;
    let migrated = 0;
    for (const row of rows ?? []) {
      const url = new URL(row.document_url);
      if (url.origin !== new URL(Deno.env.get("SUPABASE_URL")!).origin) throw new Error("Unexpected file origin");
      const path = decodeURIComponent(url.pathname.split("/storage/v1/object/public/product-images/")[1] ?? "");
      if (!path.startsWith(`${row.user_id}/`) || path.includes("..")) throw new Error("Unexpected file path");
      const target = `${row.user_id}/legacy-${row.id}.${path.split(".").pop()}`;
      let { data: file } = await client.storage.from("product-images").download(path);
      // Recover safely if a previous attempt removed the public copy before the record update.
      if (!file) ({ data: file } = await client.storage.from("verification-documents").download(target));
      if (!file) throw new Error("Document missing");
      const uploaded = await client.storage.from("verification-documents").upload(target, file, { upsert: true, contentType: file.type });
      if (uploaded.error) throw uploaded.error;
      const removed = await client.storage.from("product-images").remove([path]);
      if (removed.error) throw removed.error;
      const updated = await client.from("seller_verifications").update({ document_url: target }).eq("id", row.id);
      if (updated.error) throw updated.error;
      migrated++;
    }
    return jsonResponse({ migrated });
  } catch (error) {
    console.error("Verification document migration failed", error);
    return jsonResponse({ error: "Hujjatlarni ko'chirib bo'lmadi" }, 500);
  }
});
