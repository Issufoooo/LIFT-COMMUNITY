import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/features/auth/AuthProvider";
import { Search, Download } from "lucide-react";
import * as XLSX from "xlsx";

interface ParticipantRow {
  id: string;
  ticket_type: string;
  payment_status: string;
  checked_in_at: string | null;
  profiles: { name: string; phone: string | null; city: string | null } | null;
  events: { title: string } | null;
}

function useParticipants() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["admin-participants", profile?.organizationId],
    enabled: !!profile,
    queryFn: async (): Promise<ParticipantRow[]> => {
      const { data, error } = await supabase
        .from("event_registrations")
        .select("id, ticket_type, payment_status, checked_in_at, profiles(name, phone, city), events(title)")
        .eq("organization_id", profile!.organizationId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as ParticipantRow[];
    },
  });
}

export default function AdminParticipantsPage() {
  const { data: participants, isLoading } = useParticipants();
  const [query, setQuery] = useState("");

  const filtered = (participants ?? []).filter((p) =>
    p.profiles?.name?.toLowerCase().includes(query.toLowerCase()),
  );

  function exportExcel() {
    const rows = filtered.map((p) => ({
      Nome: p.profiles?.name,
      Telefone: p.profiles?.phone,
      Cidade: p.profiles?.city,
      Evento: p.events?.title,
      Modalidade: p.ticket_type,
      Pagamento: p.payment_status,
      "Check-in": p.checked_in_at ? new Date(p.checked_in_at).toLocaleString("pt-MZ") : "—",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Participantes");
    XLSX.writeFile(wb, "participantes-lift.xlsx");
    toast.success("Excel exportado");
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-black">Participantes</h1>
        <button
          onClick={exportExcel}
          className="flex items-center gap-2 rounded-full border border-lift-line px-4 py-2 text-sm font-semibold"
        >
          <Download size={16} /> Exportar Excel
        </button>
      </div>

      <div className="relative mt-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-lift-ink/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pesquisar participante…"
          className="w-full rounded-full border border-lift-line bg-white py-2 pl-9 pr-4 text-sm outline-none"
        />
      </div>

      {isLoading && <p className="mt-8 text-lift-ink/50">A carregar…</p>}

      <div className="mt-4 overflow-x-auto rounded-2xl border border-lift-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-lift-paper text-lift-ink/60">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Evento</th>
              <th className="px-4 py-3">Modalidade</th>
              <th className="px-4 py-3">Pagamento</th>
              <th className="px-4 py-3">Check-in</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lift-line">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium">{p.profiles?.name}</td>
                <td className="px-4 py-3">{p.events?.title}</td>
                <td className="px-4 py-3">{p.ticket_type === "event_tshirt" ? "Inscrição + Camiseta" : "Inscrição"}</td>
                <td className="px-4 py-3">{p.payment_status}</td>
                <td className="px-4 py-3">{p.checked_in_at ? "Feito" : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {!isLoading && filtered.length === 0 && <p className="p-6 text-lift-ink/50">Nenhum participante encontrado.</p>}
      </div>
    </div>
  );
}
