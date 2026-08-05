import { Link } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthProvider";
import { Trophy, Ticket, TrendingUp } from "lucide-react";
import { useMyRegistrations } from "../api/useProfile";

export default function DashboardPage() {
  const { profile } = useAuth();
  const { data: registrations } = useMyRegistrations();

  return (
    <div>
      <h1 className="font-display text-2xl font-black">Olá, {profile?.name?.split(" ")[0]} 👋</h1>
      <p className="mt-1 text-lift-ink/60">O teu resumo na comunidade LIFT.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={TrendingUp} label="XP" value={profile?.xp ?? 0} />
        <StatCard icon={Trophy} label="Nível" value={profile?.level ?? 1} />
        <StatCard icon={Ticket} label="Pontos" value={profile?.points ?? 0} />
      </div>

      <div className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Os meus próximos eventos</h2>
          <Link to="/app/bilhetes" className="text-sm font-semibold text-lift-primary">
            Ver todos →
          </Link>
        </div>

        <div className="space-y-3">
          {(registrations ?? []).slice(0, 3).map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-xl border border-lift-line bg-white p-4">
              <div>
                <p className="font-semibold">{r.eventTitle}</p>
                <p className="text-sm text-lift-ink/60">
                  {r.paymentStatus === "paid" ? "Confirmado" : "Pagamento pendente"}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  r.paymentStatus === "paid"
                    ? "bg-lift-success/10 text-lift-success"
                    : "bg-lift-warning/10 text-lift-warning"
                }`}
              >
                {r.paymentStatus === "paid" ? "Pago" : "Pendente"}
              </span>
            </div>
          ))}

          {(registrations ?? []).length === 0 && (
            <p className="text-lift-ink/50">Ainda não estás inscrito em nenhum evento.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Trophy; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-lift-line bg-white p-5">
      <Icon className="text-lift-primary" size={22} />
      <p className="mt-3 font-display text-2xl font-black">{value}</p>
      <p className="text-sm text-lift-ink/60">{label}</p>
    </div>
  );
}
