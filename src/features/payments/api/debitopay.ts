import { supabase } from "@/lib/supabase/client";
import type { DebitoPayChargeRequest, DebitoPayChargeResponse } from "@/types/domain";

/**
 * IMPORTANTE:
 * A chave secreta da DebitoPay NUNCA deve viver no frontend.
 * Este serviço chama a nossa própria Edge Function `debitopay-charge`,
 * que por sua vez fala com a API da DebitoPay usando a secret key
 * guardada nos secrets do Supabase (ver supabase/functions/debitopay-charge).
 *
 * Ajustar o payload/endpoint exatos da DebitoPay conforme a documentação
 * que já usas nos outros projetos — os nomes de campo abaixo são um
 * mapeamento genérico e estão isolados nesta função para facilitar.
 */
export async function initiateDebitoPayCharge(
  payload: DebitoPayChargeRequest,
): Promise<DebitoPayChargeResponse> {
  const { data, error } = await supabase.functions.invoke("debitopay-charge", {
    body: payload,
  });

  if (error) {
    return { success: false, status: "failed", message: error.message };
  }

  return data as DebitoPayChargeResponse;
}

/**
 * Polling do estado de um pagamento (a confirmação real chega por webhook
 * da DebitoPay -> Edge Function `debitopay-webhook` -> tabela `payments`).
 * O frontend faz polling curto (2-3s) sobre a tabela `payments` via Supabase
 * Realtime em vez de perguntar à DebitoPay diretamente.
 */
export function subscribeToPaymentStatus(
  paymentId: string,
  onUpdate: (status: string) => void,
) {
  const channel = supabase
    .channel(`payment-${paymentId}`)
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "payments", filter: `id=eq.${paymentId}` },
      (payload) => {
        onUpdate((payload.new as { status: string }).status);
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
