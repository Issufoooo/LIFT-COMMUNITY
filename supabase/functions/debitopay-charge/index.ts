// Edge Function: debitopay-charge
// Recebe um pedido de cobrança do frontend, cria o registo de pagamento
// como "pending" e chama a API da DebitoPay para iniciar o USSD push
// (M-Pesa ou e-Mola) no telemóvel do utilizador.
//
// Configurar como secret no projeto Supabase:
//   supabase secrets set DEBITOPAY_SECRET_KEY=xxxxx
//   supabase secrets set DEBITOPAY_API_URL=https://api.debitopay.co.mz/v1
//
// Ajustar `endpoint` e o `body` exatos conforme a documentação da DebitoPay
// que já usas noutros projetos — mantive aqui a forma mais comum deste
// tipo de agregador (POST /charges com method/phone/amount/reference).

import { createClient } from "npm:@supabase/supabase-js@2";

const DEBITOPAY_API_URL = Deno.env.get("DEBITOPAY_API_URL") ?? "https://api.debitopay.co.mz/v1";
const DEBITOPAY_SECRET_KEY = Deno.env.get("DEBITOPAY_SECRET_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

Deno.serve(async (req) => {
  try {
    const body = await req.json();
    const { organizationId, amount, method, phone, reference, description } = body;

    if (!organizationId || !amount || !method || !phone || !reference) {
      return json({ success: false, status: "failed", message: "Campos em falta" }, 400);
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Regista o pagamento localmente como "pending" antes de chamar a DebitoPay
    const isOrder = reference.startsWith("order_");
    const { data: paymentRow, error: insertError } = await supabaseAdmin
      .from("payments")
      .insert({
        organization_id: organizationId,
        order_id: isOrder ? reference.replace("order_", "") : null,
        registration_id: !isOrder ? reference.replace("registration_", "") : null,
        provider: "debitopay",
        provider_method: method,
        amount,
        status: "pending",
      })
      .select()
      .single();

    if (insertError) {
      return json({ success: false, status: "failed", message: insertError.message }, 500);
    }

    // 2. Chama a API da DebitoPay para disparar o push USSD
    const debitoResponse = await fetch(`${DEBITOPAY_API_URL}/charges`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEBITOPAY_SECRET_KEY}`,
      },
      body: JSON.stringify({
        method, // "mpesa" | "emola"
        phone,
        amount,
        reference: paymentRow.id,
        description,
        callback_url: `${SUPABASE_URL}/functions/v1/debitopay-webhook`,
      }),
    });

    const debitoData = await debitoResponse.json();

    if (!debitoResponse.ok) {
      await supabaseAdmin
        .from("payments")
        .update({ status: "failed", raw_callback: debitoData })
        .eq("id", paymentRow.id);

      return json(
        { success: false, status: "failed", message: debitoData?.message ?? "Erro na DebitoPay" },
        502,
      );
    }

    await supabaseAdmin
      .from("payments")
      .update({ provider_transaction_id: debitoData.transaction_id })
      .eq("id", paymentRow.id);

    return json({
      success: true,
      transactionId: debitoData.transaction_id,
      status: "pending",
      message: "Confirme o pagamento no seu telemóvel",
    });
  } catch (err) {
    return json({ success: false, status: "failed", message: String(err) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
