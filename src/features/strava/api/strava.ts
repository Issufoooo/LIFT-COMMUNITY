/**
 * Inicia o fluxo OAuth do Strava. O utilizador é redirecionado para o
 * Strava, autoriza a app, e o Strava chama o nosso redirect_uri (a
 * Edge Function `strava-oauth-callback`) com um `code` que é trocado
 * pelos tokens de acesso e guardado em `profiles`.
 *
 * Configurar no Strava API Settings:
 *   Authorization Callback Domain: <o teu domínio Supabase Edge Function>
 *
 * Variáveis de ambiente necessárias (frontend):
 *   VITE_STRAVA_CLIENT_ID
 *   VITE_STRAVA_REDIRECT_URI (URL da Edge Function strava-oauth-callback)
 */
export function connectStrava() {
  const clientId = import.meta.env.VITE_STRAVA_CLIENT_ID as string;
  const redirectUri = import.meta.env.VITE_STRAVA_REDIRECT_URI as string;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    approval_prompt: "auto",
    scope: "read,activity:read_all",
  });

  window.location.href = `https://www.strava.com/oauth/authorize?${params.toString()}`;
}
