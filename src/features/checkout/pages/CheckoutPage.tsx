import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useEventBySlug } from "@/features/events/api/useEvents";
import { useAuth } from "@/features/auth/AuthProvider";
import { supabase } from "@/lib/supabase/client";
import { initiateDebitoPayCharge, subscribeToPaymentStatus } from "@/features/payments/api/debitopay";
import type { DebitoPayMethod, TicketType, TshirtSize } from "@/types/domain";

const personalDataSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  phone: z.string().min(9, "Número de telefone inválido"),
  city: z.string().optional(),
});

type Step = "modalidade" | "tamanho" | "dados" | "pagamento" | "confirmacao";

const SIZES: TshirtSize[] = ["XS", "S", "M", "L", "XL", "XXL"];

export default function CheckoutPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: event } = useEventBySlug(slug);
  const { session, profile } = useAuth();

  const [step, setStep] = useState<Step>("modalidade");
  const [ticketType, setTicketType] = useState<TicketType>("event");
  const [tshirtSize, setTshirtSize] = useState<TshirtSize>("M");
  const [method, setMethod] = useState<DebitoPayMethod>("mpesa");
  const [paying, setPaying] = useState(false);
  const [registrationId, setRegistrationId] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(personalDataSchema),
    defaultValues: { name: profile?.name ?? "", phone: profile?.phone ?? "", city: profile?.city ?? "" },
  });

  if (!event) return <p className="mx-auto max-w-2xl px-4 py-12 text-lift-ink/50">A carregar…</p>;

  const amount = ticketType === "event_tshirt" ? event.priceEventTshirt ?? event.priceEvent : event.priceEvent;

  async function createRegistrationAndCharge(data: { name: string; phone: string; city?: string }) {
    if (!session) {
      navigate("/entrar", { state: { redirectTo: `/eventos/${slug}/checkout` } });
      return;
    }

    setPaying(true);
    setStep("pagamento");

    const { data: registration, error } = await supabase
      .from("event_registrations")
      .insert({
        organization_id: profile!.organizationId,
        event_id: event.id,
        user_id: session.user.id,
        ticket_type: ticketType,
        tshirt_size: ticketType === "event_tshirt" ? tshirtSize : null,
        amount,
        payment_status: "pending",
      })
      .select()
      .single();

    if (error || !registration) {
      setPaying(false);
      alert("Não foi possível criar a inscrição. Tenta novamente.");
      return;
    }

    setRegistrationId(registration.id);
    setQrCode(registration.qr_code);

    const charge = await initiateDebitoPayCharge({
      organizationId: profile!.organizationId,
      amount,
      method,
      phone: data.phone,
      reference: `registration_${registration.id}`,
      description: `Inscrição — ${event.title}`,
    });

    if (!charge.success) {
      setPaying(false);
      alert(charge.message ?? "Pagamento falhou. Tenta novamente.");
      return;
    }

    // Aguarda confirmação assíncrona via webhook -> Realtime
    const { data: paymentRow } = await supabase
      .from("payments")
      .select("id")
      .eq("registration_id", registration.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (paymentRow) {
      subscribeToPaymentStatus(paymentRow.id, (status) => {
        if (status === "paid") {
          setPaying(false);
          setStep("confirmacao");
        } else if (status === "failed" || status === "cancelled") {
          setPaying(false);
          alert("Pagamento não confirmado. Tenta novamente.");
        }
      });
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-display text-2xl font-black">{event.title}</h1>
      <StepIndicator step={step} />

      {step === "modalidade" && (
        <div className="mt-8 space-y-3">
          <ModalityOption
            label="Só inscrição"
            price={event.priceEvent}
            selected={ticketType === "event"}
            onClick={() => setTicketType("event")}
          />
          {event.priceEventTshirt && (
            <ModalityOption
              label="Inscrição + Camiseta"
              price={event.priceEventTshirt}
              selected={ticketType === "event_tshirt"}
              onClick={() => setTicketType("event_tshirt")}
            />
          )}
          <button
            onClick={() => setStep(ticketType === "event_tshirt" ? "tamanho" : "dados")}
            className="mt-6 w-full rounded-full bg-lift-primary py-3 font-semibold text-white"
          >
            Continuar
          </button>
        </div>
      )}

      {step === "tamanho" && (
        <div className="mt-8">
          <p className="mb-3 font-semibold">Escolhe o tamanho da camiseta</p>
          <div className="grid grid-cols-3 gap-3">
            {SIZES.map((size) => (
              <button
                key={size}
                onClick={() => setTshirtSize(size)}
                className={`rounded-xl border py-3 font-semibold ${
                  tshirtSize === size ? "border-lift-primary bg-lift-primary/10" : "border-lift-line"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
          <button
            onClick={() => setStep("dados")}
            className="mt-6 w-full rounded-full bg-lift-primary py-3 font-semibold text-white"
          >
            Continuar
          </button>
        </div>
      )}

      {step === "dados" && (
        <form onSubmit={handleSubmit(createRegistrationAndCharge)} className="mt-8 space-y-4">
          <Field label="Nome completo" error={errors.name?.message}>
            <input {...register("name")} className="input" />
          </Field>
          <Field label="Telefone (para pagamento)" error={errors.phone?.message}>
            <input {...register("phone")} placeholder="84xxxxxxx" className="input" />
          </Field>
          <Field label="Cidade">
            <input {...register("city")} className="input" />
          </Field>

          <div>
            <p className="mb-2 font-semibold">Método de pagamento</p>
            <div className="flex gap-3">
              <MethodButton label="M-Pesa" active={method === "mpesa"} onClick={() => setMethod("mpesa")} />
              <MethodButton label="e-Mola" active={method === "emola"} onClick={() => setMethod("emola")} />
            </div>
          </div>

          <div className="rounded-xl bg-lift-line/40 p-4 text-sm">
            Total a pagar: <span className="font-bold">{amount.toLocaleString("pt-MZ")} MT</span>
            <br />
            Pago via DebitoPay ({method === "mpesa" ? "M-Pesa" : "e-Mola"})
          </div>

          <button type="submit" className="w-full rounded-full bg-lift-primary py-3 font-semibold text-white">
            Pagar agora
          </button>
        </form>
      )}

      {step === "pagamento" && (
        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <Loader2 className="animate-spin text-lift-primary" size={40} />
          <p className="font-semibold">Confirma o pagamento no teu telemóvel</p>
          <p className="text-sm text-lift-ink/60">
            Vais receber um pedido {method === "mpesa" ? "M-Pesa" : "e-Mola"} da DebitoPay. Introduz o teu PIN
            para confirmar.
          </p>
        </div>
      )}

      {step === "confirmacao" && qrCode && (
        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <CheckCircle2 className="text-lift-success" size={48} />
          <p className="font-display text-xl font-black">Inscrição confirmada!</p>
          <div className="rounded-2xl border border-lift-line bg-white p-6">
            <QRCodeSVG value={qrCode} size={200} />
          </div>
          <p className="text-sm text-lift-ink/60">
            Mostra este QR Code no check-in do evento. Também o encontras em "Os meus bilhetes".
          </p>
          <button
            onClick={() => navigate("/app/bilhetes")}
            className="rounded-full bg-lift-ink px-6 py-3 font-semibold text-white"
          >
            Ver os meus bilhetes
          </button>
        </div>
      )}
    </div>
  );
}

function StepIndicator({ step }: { step: Step }) {
  const steps: Step[] = ["modalidade", "tamanho", "dados", "pagamento", "confirmacao"];
  const idx = steps.indexOf(step);
  return (
    <div className="mt-6 flex gap-2">
      {steps.map((s, i) => (
        <div
          key={s}
          className={`h-1.5 flex-1 rounded-full ${i <= idx ? "bg-lift-primary" : "bg-lift-line"}`}
        />
      ))}
    </div>
  );
}

function ModalityOption({
  label,
  price,
  selected,
  onClick,
}: {
  label: string;
  price: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-xl border px-5 py-4 text-left ${
        selected ? "border-lift-primary bg-lift-primary/10" : "border-lift-line"
      }`}
    >
      <span className="font-semibold">{label}</span>
      <span className="font-bold">{price.toLocaleString("pt-MZ")} MT</span>
    </button>
  );
}

function MethodButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-xl border py-3 font-semibold ${
        active ? "border-lift-primary bg-lift-primary/10" : "border-lift-line"
      }`}
    >
      {label}
    </button>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-lift-danger">{error}</span>}
    </label>
  );
}
