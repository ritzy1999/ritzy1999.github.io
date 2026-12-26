// Supabase Edge Function "notify": emails you when someone signs the guestbook or sends a private visit note.
// Secrets it needs (Supabase → Edge Functions → Secrets): EMAIL_RESEND (your Resend API key; RESEND_API_KEY also works), NOTIFY_TO (your email), WEBHOOK_SECRET (any long random text).
Deno.serve(async (req) => {
  if (req.headers.get("x-webhook-secret") !== Deno.env.get("WEBHOOK_SECRET")) return new Response("unauthorised", { status: 401 });
  const payload = await req.json().catch(() => ({}));
  const r = payload.record ?? {}, table = payload.table;
  if (payload.type !== "INSERT" || !["guestbook", "visitor_notes"].includes(table)) return new Response("ignored");
  const clip = (s: unknown, n = 500) => String(s ?? "").slice(0, n);
  const subject = table === "guestbook" ? `New guestbook note from ${clip(r.name, 60)}` : `${clip(r.name, 60)} visited your portfolio`;
  const text = table === "guestbook"
    ? [`Name: ${clip(r.name, 60)}`, `Note: ${clip(r.message)}`, "", "It stays hidden until you approve it: Supabase → Table Editor → guestbook → tick approved."].join("\n")
    : [`Name: ${clip(r.name, 60)}`, `Contact: ${clip(r.contact, 120) || "(none given)"}`, `Message: ${clip(r.message) || "(none)"}`, "", "Only you can see this (Supabase → Table Editor → visitor_notes)."].join("\n");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("EMAIL_RESEND") ?? Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Portfolio <onboarding@resend.dev>", to: [Deno.env.get("NOTIFY_TO")], subject, text }),
  });
  return new Response(res.ok ? "sent" : await res.text(), { status: res.ok ? 200 : 502 });
});
