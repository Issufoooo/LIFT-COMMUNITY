// Edge Function: debitopay-webhook
// Recebe a confirmação assíncrona da DebitoPay (M-Pesa/e-Mola) e atualiza
// o registo de pagamento, a inscrição/encomenda associada, e dispara XP/pontos
// de fidelidade quando aplicável.
//
// Configurar o URL desta função no painel da DebitoPay como callback_url,
// e validar a assinatura do webhook (ver DEBITOPAY_WEBHOOK_SECRET) conforme
// o mecanismo de assinatura que a DebitoPay fornecer (HMAC ou IP allowlist).

import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const DEBITOPAY_WEBHOOK_SECRET = Deno.env.get("DEBITOPAY_WEBHOOK_SECRET");

Deno.serve(async (req) => {
  // TODO: validar assinatura/segredo do webhook conforme doc da DebitoPay
  if (DEBITOPAY_WEBHOOK_SECRET) {
    const signature = req.headers.get("x-debitopay-signature");
    if (signature !== DEBITOPAY_WEBHOOK_SECRET) {
      return new Response("unauthorized", { status: 401 });
    }
  }

  const payload = await req.json();
  const { reference, status, transaction_id } = payload; // reference = payments.id

  const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  const newStatus = mapDebitoPayStatus(status);

  const { data: payment, error } = await supabaseAdmin
    .from("payments")
    .update({
      status: newStatus,
      provider_transaction_id: transaction_id,
      raw_callback: payload,
    })
    .eq("id", reference)
    .select()
    .single();

  if (error || !payment) {
    return new Response(JSON.stringify({ ok: false, error: error?.message }), { status: 404 });
  }

  if (newStatus === "paid") {
    if (payment.registration_id) {
      await supabaseAdmin
        .from("event_registrations")
        .update({ payment_status: "paid" })
        .eq("id", payment.registration_id);

      // Atribui XP/pontos e notifica o participante
      const { data: registration } = await supabaseAdmin
        .from("event_registrations")
        .select("user_id, organization_id")
        .eq("id", payment.registration_id)
        .single();

      if (registration) {
        await supabaseAdmin.from("points_ledger").insert({
          organization_id: registration.organization_id,
          user_id: registration.user_id,
          amount: 50,
          reason: "event_completed",
          reference_id: payment.registration_id,
        });

        await supabaseAdmin.from("notifications").insert({
          organization_id: registration.organization_id,
          user_id: registration.user_id,
          title: "Pagamento confirmado",
          body: "A tua inscrição está confirmada. O teu QR Code já está disponível.",
          type: "payment_confirmed",
        });
      }
    }

    if (payment.order_id) {
      await supabaseAdmin.from("orders").update({ status: "paid" }).eq("id", payment.order_id);
    }
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" },
  });
});

function mapDebitoPayStatus(status: string): "paid" | "failed" | "cancelled" | "pending" {
  switch (status) {
    case "success":
    case "paid":
    case "completed":
      return "paid";
    case "failed":
    case "declined":
      return "failed";
    case "cancelled":
      return "cancelled";
    default:
      return "pending";
  }
}
