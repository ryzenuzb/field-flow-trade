import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { requireRole } from "../_shared/require-role.ts";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";

const request = (token?: string) => new Request("http://localhost", { headers: token ? { Authorization: `Bearer ${token}` } : {} });
function fakeClient(valid: boolean, roles: string[]) {
  return (() => ({ auth: { getUser: async () => ({ data: { user: valid ? { id: "user-id" } : null }, error: valid ? null : new Error("Invalid token") }) },
    rpc: async (_name: string, args: { _role: string }) => ({ data: roles.includes(args._role), error: null }),
  })) as unknown as Parameters<typeof requireRole>[2];
}
Deno.test("Anonymous requests cannot send account emails", async () => {
  assertEquals((await requireRole(request(), ["admin"], fakeClient(false, [])))?.status, 401);
});
Deno.test("Invalid tokens cannot read metrics", async () => {
  assertEquals((await requireRole(request("invalid"), ["admin", "sub_admin"], fakeClient(false, ["admin"])))?.status, 401);
});
Deno.test("Ordinary buyers cannot send emails or read metrics", async () => {
  assertEquals((await requireRole(request("buyer"), ["admin"], fakeClient(true, ["buyer"])))?.status, 403);
  assertEquals((await requireRole(request("buyer"), ["admin", "sub_admin"], fakeClient(true, ["buyer"])))?.status, 403);
});
Deno.test("Sub-admin cannot send block notices but may read metrics", async () => {
  assertEquals((await requireRole(request("staff"), ["admin"], fakeClient(true, ["sub_admin"])))?.status, 403);
  assertEquals(await requireRole(request("staff"), ["admin", "sub_admin"], fakeClient(true, ["sub_admin"])), null);
});
Deno.test("Admin may send notices", async () => {
  assertEquals(await requireRole(request("admin"), ["admin"], fakeClient(true, ["admin"])), null);
});
Deno.test("Only the managed schedule credential authenticates cron", () => {
  const old = Deno.env.get("LOVABLE_CRON_SECRET");
  const previous = Deno.env.get("LOVABLE_CRON_SECRET_PREVIOUS");
  Deno.env.set("LOVABLE_CRON_SECRET", "test-only-credential");
  Deno.env.delete("LOVABLE_CRON_SECRET_PREVIOUS");
  try {
    assertEquals(authenticateCronRequest(request("anon-key"))?.status, 401);
    assertEquals(authenticateCronRequest(request("test-only-credential")), null);
  } finally {
    if (old === undefined) Deno.env.delete("LOVABLE_CRON_SECRET"); else Deno.env.set("LOVABLE_CRON_SECRET", old);
    if (previous !== undefined) Deno.env.set("LOVABLE_CRON_SECRET_PREVIOUS", previous);
  }
});
