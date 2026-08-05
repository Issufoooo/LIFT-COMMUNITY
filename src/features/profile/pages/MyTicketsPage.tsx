import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { QRCodeSVG } from "qrcode.react";
import { useMyRegistrations } from "../api/useProfile";

export default function MyTicketsPage() {
  const { data: registrations, isLoading } = useMyRegistrations();

  return (
    <div>
      <h1 className="font-display text-2xl font-black">Os meus bilhetes</h1>
      <p className="mt-1 text-lift-ink/60">Os teus QR Codes para check-in nos eventos.</p>

      {isLoading && <p className="mt-8 text-lift-ink/50">A carregar…</p>}

      <div className="mt-6 space-y-4">
        {(registrations ?? []).map((r) => (
          <div key={r.id} className="flex flex-col gap-4 rounded-2xl border border-lift-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-lg font-bold">{r.eventTitle}</p>
              {r.eventDate && (
                <p className="text-sm text-lift-ink/60">
                  {format(new Date(r.eventDate), "d 'de' MMMM 'de' yyyy", { locale: pt })}
                </p>
              )}
              <span
                className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                  r.paymentStatus === "paid"
                    ? "bg-lift-success/10 text-lift-success"
                    : "bg-lift-warning/10 text-lift-warning"
                }`}
              >
                {r.paymentStatus === "paid" ? "Pago" : "Pagamento pendente"}
              </span>
            </div>

            {r.paymentStatus === "paid" && (
              <div className="rounded-xl border border-lift-line bg-lift-paper p-3">
                <QRCodeSVG value={r.qrCode} size={110} />
              </div>
            )}
          </div>
        ))}

        {!isLoading && (registrations ?? []).length === 0 && (
          <p className="text-lift-ink/50">Ainda não tens bilhetes.</p>
        )}
      </div>
    </div>
  );
}
