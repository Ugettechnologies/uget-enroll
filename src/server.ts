import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL || "https://mcmyjsszuipdcfnjvigp.supabase.co";
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_hlZQZCGGFp8ls6UXCBv6jg_feh6pH4S";

async function handlePaystackWebhook(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ status: "success" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }

  try {
    const rawBody = await request.text();
    const payload = rawBody ? JSON.parse(rawBody) : null;

    if (payload?.event === "charge.success" && payload?.data?.status === "success") {
      const tx = payload.data;
      const reference = String(tx.reference || "").trim();
      const email = String(tx.customer?.email || "").trim().toLowerCase();

      if (reference && email) {
        const sbHeaders = {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        };

        // Check if this payment reference was already saved by the frontend callback
        const existingPayRes = await fetch(
          `${SUPABASE_URL}/rest/v1/payments?payment_ref=eq.${encodeURIComponent(reference)}&select=id`,
          { headers: sbHeaders },
        );
        const existingPay = existingPayRes.ok ? await existingPayRes.json() : [];

        if (!Array.isArray(existingPay) || existingPay.length === 0) {
          const customFields: Array<{ variable_name?: string; value?: string }> =
            tx.metadata?.custom_fields || [];
          const fieldVal = (name: string) =>
            customFields.find((f) => f.variable_name === name)?.value || "";

          const savedPayload = tx.metadata?.applicant_payload;
          const fullName =
            savedPayload?.full_name || fieldVal("full_name") || email.split("@")[0];
          const track = savedPayload?.track || fieldVal("track") || "AI Automation";
          const phone = savedPayload?.phone || fieldVal("phone") || "";
          const paidDate = (tx.paid_at ? String(tx.paid_at) : new Date().toISOString()).split("T")[0];
          const amountNgn = Number(tx.amount || 0) / 100;

          const appRow = savedPayload
            ? { ...savedPayload, email }
            : {
                track,
                track_reason: "Passionate about building a career in this field",
                full_name: fullName,
                email,
                phone,
                gender: "Not specified",
                date_of_birth: null,
                residential_address: null,
                state_region: "Nigeria",
                country: "Nigeria",
                linkedin_url: null,
                highest_qualification: "Not specified",
                institution: null,
                course_of_study: null,
                current_status: "Not specified",
                studied_before: false,
                experience_level: "Beginner",
                why_apply: "Cohort 2 Tech Scholarship Admission",
                goals: "Acquire in-demand practical digital skills",
                two_year_vision: "Professional Growth in Tech",
                has_computer: true,
                has_internet: true,
                can_commit: true,
                portfolio_url: null,
                github_url: null,
                design_profile_url: null,
                other_links: null,
                emergency_name: null,
                emergency_relationship: null,
                emergency_phone: null,
                heard_from: "Online",
                referral_code: null,
                signature: fullName,
                agreed_to_terms: true,
              };

          const appRes = await fetch(`${SUPABASE_URL}/rest/v1/scholarship_applications`, {
            method: "POST",
            headers: sbHeaders,
            body: JSON.stringify([appRow]),
          });
          if (appRes.ok) {
            const insertedApps = await appRes.json();
            const appId = insertedApps?.[0]?.id;
            if (appId) {
              await fetch(`${SUPABASE_URL}/rest/v1/payments`, {
                method: "POST",
                headers: sbHeaders,
                body: JSON.stringify([
                  {
                    application_id: appId,
                    payment_status: "Paid",
                    payment_sender: fullName,
                    payment_amount: amountNgn,
                    payment_date: paidDate,
                    payment_ref: reference,
                  },
                ]),
              });
            }
          }
        }
      }
    }
  } catch (err) {
    console.error("Paystack webhook processing error:", err);
  }

  return new Response(JSON.stringify({ status: "success" }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/api/paystack-webhook") {
        return await handlePaystackWebhook(request);
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
