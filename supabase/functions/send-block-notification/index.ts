import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2.120.0/cors";
import { z } from "npm:zod@3";
import { requireRole, jsonResponse } from "../_shared/require-role.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const BodySchema = z.object({ userId: z.string().uuid() }).strict();
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const denied = await requireRole(req, ["admin"]);
    if (denied) return denied;
    if (req.method !== "POST") return jsonResponse({ error: "Faqat POST ruxsat etilgan" }, 405);
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return jsonResponse({ error: "Foydalanuvchi noto'g'ri ko'rsatilgan" }, 400);
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: profile, error } = await client.from("profiles")
      .select("email,full_name,is_blocked,block_reason").eq("user_id", parsed.data.userId).single();
    if (error || !profile?.email) return jsonResponse({ error: "Foydalanuvchi topilmadi" }, 404);
    const email = profile.email;
    const fullName = escapeHtml(profile.full_name ?? "Foydalanuvchi");
    const blockReason = escapeHtml(profile.block_reason ?? "");
    const isBlocked = profile.is_blocked === true;

    const subject = isBlocked 
      ? "FarmTrade - Hisobingiz bloklandi" 
      : "FarmTrade - Hisobingiz qayta faollashtirildi";

    const htmlContent = isBlocked 
      ? `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
            .footer { background: #f3f4f6; padding: 15px; text-align: center; font-size: 12px; color: #6b7280; border-radius: 0 0 8px 8px; }
            .reason-box { background: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 8px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚠️ Hisob Bloklandi</h1>
            </div>
            <div class="content">
              <p>Hurmatli <strong>${fullName}</strong>,</p>
              <p>Sizning FarmTrade platformasidagi hisobingiz admin tomonidan bloklandi.</p>
              ${blockReason ? `
              <div class="reason-box">
                <strong>Bloklash sababi:</strong>
                <p>${blockReason}</p>
              </div>
              ` : ''}
              <p>Agar siz bu qaror noto'g'ri deb hisoblasangiz, iltimos admin bilan bog'laning.</p>
              <p>Hurmat bilan,<br>FarmTrade jamoasi</p>
            </div>
            <div class="footer">
              © 2024 FarmTrade. Barcha huquqlar himoyalangan.
            </div>
          </div>
        </body>
        </html>
      `
      : `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #16a34a; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
            .footer { background: #f3f4f6; padding: 15px; text-align: center; font-size: 12px; color: #6b7280; border-radius: 0 0 8px 8px; }
            .success-box { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 15px; border-radius: 8px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Hisob Qayta Faollashtirildi</h1>
            </div>
            <div class="content">
              <p>Hurmatli <strong>${fullName}</strong>,</p>
              <div class="success-box">
                <p>Sizning FarmTrade platformasidagi hisobingiz qayta faollashtirildi!</p>
              </div>
              <p>Endi platformaga kirishingiz va barcha xizmatlardan foydalanishingiz mumkin.</p>
              <p>Hurmat bilan,<br>FarmTrade jamoasi</p>
            </div>
            <div class="footer">
              © 2024 FarmTrade. Barcha huquqlar himoyalangan.
            </div>
          </div>
        </body>
        </html>
      `;

    const emailResponse = await resend.emails.send({
      from: "FarmTrade <onboarding@resend.dev>",
      to: [email],
      subject: subject,
      html: htmlContent,
    });

    if (emailResponse.error) throw new Error("Email delivery failed");

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-block-notification function:", error);
    return new Response(
      JSON.stringify({ error: "Xabarni yuborib bo'lmadi" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

Deno.serve(handler);
