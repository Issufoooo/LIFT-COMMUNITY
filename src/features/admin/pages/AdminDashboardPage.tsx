import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/features/auth/AuthProvider";
import { DollarSign, CalendarCheck, Users, TrendingUp } from "lucide-react";

function useAdminMetrics() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["admin-metrics", profile?.organizationId],
    enabled: !!profile,
    queryFn: async () => {
      const orgId = profile!.organizationId;

      const [{ count: activeEvents }, { count: participants }, { data: payments }] = await Promise.all([
        supabase
          .from("events")
          .select("*", { count: "exact", head: true })
          .eq("organization_id", orgId)
          .eq("status", "published"),
        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("organization_id", orgId),
        supabase.from("payments").select("amount").eq("organization_id", orgId).eq("status", "paid"),
      ]);

      const revenue = (payments ?? []).reduce((sum, p) => sum + Number(p.amount), 0);

      return {
        activeEvents: activeEvents ?? 0,
        participants: participants ?? 0,
        revenue,
      };
    },
  });
}

export default function AdminDashboardPage() {
  const { data } = useAdminMetrics();

  return (
    <div>
      <h1 className="font-display text-2xl font-black">Dashboard</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard icon={DollarSign} label="Receita (paga)" value={`${(data?.revenue ?? 0).toLocaleString("pt-MZ")} MT`} />
        <MetricCard icon={CalendarCheck} label="Eventos ativos" value={data?.activeEvents ?? 0} />
        <MetricCard icon={Users} label="Utilizadores" value={data?.participants ?? 0} />
        <MetricCard icon={TrendingUp} label="Conversão" value="—" hint="Disponível em v1.5 (Analytics)" />
      </div>

      <div className="mt-10 rounded-2xl border border-lift-line bg-white p-6 text-sm text-lift-ink/60">
        Relatórios detalhados, gráficos de vendas e mapa de participantes chegam na v1.5 do roadmap.
      </div>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof DollarSign;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-lift-line bg-white p-5">
      <Icon className="text-lift-primary" size={20} />
      <p className="mt-3 font-display text-xl font-black">{value}</p>
      <p className="text-sm text-lift-ink/60">{label}</p>
      {hint && <p className="mt-1 text-xs text-lift-ink/40">{hint}</p>}
    </div>
  );
}
