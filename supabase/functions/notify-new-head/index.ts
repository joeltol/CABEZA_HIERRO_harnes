// Supabase Edge Function: notify-new-head
// Sends a push notification to opted-in users when a new head is published.
//
// Deploy:
//   supabase functions deploy notify-new-head --no-verify-jwt
//   supabase secrets set SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=...
//   (FCM) supabase secrets set FCM_SERVICE_ACCOUNT="$(cat service-account.json)"
//   (APNs) supabase secrets set APNS_KEY_ID=... APNS_TEAM_ID=... APNS_P8="$(cat AuthKey.p8)"
//
// Required secrets:
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
// Optional (at least one to actually deliver):
//   FCM_SERVICE_ACCOUNT (JSON string) for Android / web FCM
//   APNS_KEY_ID, APNS_TEAM_ID, APNS_P8 for iOS APNs
//
// Body: { "head_id": "…", "title": "…", "region": "Flekkefjord" }

import { createClient } from "npm:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

function sanitize(text: string | undefined) {
  return String(text || "").slice(0, 120);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let payload: Record<string, string> = {};
  try {
    payload = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const title = sanitize(payload.title) || "Nytt jernhode";
  const region = sanitize(payload.region);
  const body = region
    ? `Et nytt jernhode er publisert i ${region}.`
    : "Et nytt jernhode er publisert.";

  const { data: tokens, error } = await supabase
    .from("push_tokens")
    .select("id, token, platform")
    .eq("enabled", true);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!tokens || tokens.length === 0) {
    return new Response(JSON.stringify({ sent: 0, skipped: "no tokens" }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const sent: string[] = [];
  const skipped: string[] = [];

  const fcm = tokens.filter((t) => t.platform === "android" || t.platform === "web");
  const ios = tokens.filter((t) => t.platform === "ios");

  // Android / web via FCM
  const fcmConfig = Deno.env.get("FCM_SERVICE_ACCOUNT");
  if (fcm && fcmConfig) {
    try {
      const admin = await import("npm:firebase-admin@12");
      if (!admin.apps?.length) {
        admin.initializeApp({ credential: admin.credential.cert(JSON.parse(fcmConfig)) });
      }
      const result = await admin.messaging().sendEachForMulticast({
        tokens: fcm.map((t) => t.token),
        notification: { title: "Jernhoder · " + title, body },
        data: { head_id: payload.head_id || "", title, region },
      });
      sent.push(`${result.successCount} fcm`);
      if (result.failureCount) skipped.push(`${result.failureCount} fcm failures`);
    } catch (e) {
      skipped.push("fcm: " + String(e));
    }
  } else if (fcm.length) {
    skipped.push(`${fcm.length} fcm (FCM_SERVICE_ACCOUNT not set)`);
  }

  // iOS via APNs
  if (ios.length && Deno.env.get("APNS_P8")) {
    skipped.push(`${ios.length} apns (implement APNs provider or use a push gateway)`);
  } else if (ios.length) {
    skipped.push(`${ios.length} apns (APNS_P8 not set)`);
  }

  // Mark as notified so the scheduled cron does not send it twice.
  if (payload.head_id) {
    await supabase
      .from("jernhoder_heads")
      .update({ notified_at: new Date().toISOString() })
      .eq("id", payload.head_id);
  }

  return new Response(JSON.stringify({ sent, skipped }), {
    headers: { "Content-Type": "application/json" },
  });
});
