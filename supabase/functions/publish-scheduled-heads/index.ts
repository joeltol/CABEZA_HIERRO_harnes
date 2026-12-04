// Supabase Edge Function: publish-scheduled-heads
// Runs on a schedule (e.g. every 5 minutes) and sends the push notification
// for heads whose publish_at time has passed and that have not been notified.
//
// Deploy:
//   supabase functions deploy publish-scheduled-heads --no-verify-jwt
// Schedule (Supabase Dashboard → Edge Functions → Schedules) or pg_cron:
//   select cron.schedule('publish-scheduled-heads', '*/5 * * * *', $$
//     select net.http_post(
//       url := 'https://<project-ref>.supabase.co/functions/v1/publish-scheduled-heads',
//       headers := jsonb_build_object('Authorization', 'Bearer <service-role-key>')
//     );
//   $$);

import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { persistSession: false },
});

Deno.serve(async () => {
  const now = new Date().toISOString();

  const { data: dueHeads, error } = await supabase
    .from("jernhoder_heads")
    .select("id, title, region")
    .eq("published", true)
    .not("publish_at", "is", null)
    .lte("publish_at", now)
    .is("notified_at", null);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const results: Array<{ id: string; ok: boolean }> = [];

  for (const head of dueHeads || []) {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/notify-new-head`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SERVICE_ROLE}`,
      },
      body: JSON.stringify({ head_id: head.id, title: head.title, region: head.region }),
    });
    results.push({ id: head.id, ok: response.ok });
  }

  return new Response(JSON.stringify({ processed: results.length, results }), {
    headers: { "Content-Type": "application/json" },
  });
});
