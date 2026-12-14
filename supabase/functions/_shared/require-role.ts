import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2.120.0/cors";

export const jsonResponse = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

// Use the caller's client for both identity and stored role checks, before privileged work.
export async function requireRole(req: Request, roles: string[], factory = createClient): Promise<Response | null> {
  const authorization = req.headers.get("Authorization") ?? "";
  if (!/^Bearer \S+$/.test(authorization)) return jsonResponse({ error: "Tizimga kiring" }, 401);
  const client = factory(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
    global: { headers: { Authorization: authorization } }, auth: { persistSession: false },
  });
  const { data, error } = await client.auth.getUser(authorization.slice(7));
  if (error || !data.user) return jsonResponse({ error: "Tizimga kiring" }, 401);
  for (const role of roles) {
    const result = await client.rpc("has_role", { _user_id: data.user.id, _role: role });
    if (!result.error && result.data === true) return null;
  }
  return jsonResponse({ error: "Bu amal uchun ruxsat yo'q" }, 403);
}
