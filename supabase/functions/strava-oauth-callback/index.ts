// Edge Function: strava-oauth-callback
// Troca o `code` do OAuth do Strava pelos tokens de acesso/refresh e
// guarda-os no perfil do utilizador. Depois redireciona de volta para
// a área de perfil na app.
//
// Secrets necessários:
//   supabase secrets set STRAVA_CLIENT_ID=xxxxx
//   supabase secrets set STRAVA_CLIENT_SECRET=xxxxx
//
// Nota: esta função assume que o `state` param carrega o user_id do
// LIFT (passar isso no connectStrava() se necessário para associar
// corretamente ao perfil certo).

import { createClient } from "npm:@supabase/supabase-js@2";

const STRAVA_CLIENT_ID = Deno.env.get("STRAVA_CLIENT_ID")!;
const STRAVA_CLIENT_SECRET = Deno.env.get("STRAVA_CLIENT_SECRET")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const APP_URL = Deno.env.get("APP_URL") ?? "http://localhost:5173";

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const userId = url.searchParams.get("state"); // ver nota acima

  if (!code || !userId) {
    return Response.redirect(`${APP_URL}/app/perfil?strava=erro`, 302);
  }

  const tokenResponse = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      code,
      grant_type: "authorization_code",
    }),
  });

  const tokenData = await tokenResponse.json();

  if (!tokenResponse.ok) {
    return Response.redirect(`${APP_URL}/app/perfil?strava=erro`, 302);
  }

  const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  await supabaseAdmin
    .from("profiles")
    .update({
      strava_athlete_id: String(tokenData.athlete.id),
      strava_access_token: tokenData.access_token,
      strava_refresh_token: tokenData.refresh_token,
      strava_token_expires_at: new Date(tokenData.expires_at * 1000).toISOString(),
    })
    .eq("id", userId);

  return Response.redirect(`${APP_URL}/app/perfil?strava=ligado`, 302);
});
