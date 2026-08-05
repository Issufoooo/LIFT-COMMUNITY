import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/features/auth/AuthProvider";
import { Plus, Eye, EyeOff, Copy, Trash2 } from "lucide-react";
import type { EventStatus } from "@/types/domain";

function useAdminEvents() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["admin-events", profile?.organizationId],
    enabled: !!profile,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("organization_id", profile!.organizationId)
        .order("event_date", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export default function AdminEventsPage() {
  const { data: events, isLoading } = useAdminEvents();
  const queryClient = useQueryClient();

  async function updateStatus(id: string, status: EventStatus) {
    const { error } = await supabase.from("events").update({ status }).eq("id", id);
    if (error) toast.error("Erro ao atualizar evento");
    else {
      toast.success("Evento atualizado");
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
    }
  }

  async function duplicateEvent(event: Record<string, unknown>) {
    const { id, created_at, ...rest } = event as any;
    const { error } = await supabase
      .from("events")
      .insert({ ...rest, title: `${rest.title} (cópia)`, slug: `${rest.slug}-copia-${Date.now()}`, status: "draft" });
    if (error) toast.error("Erro ao duplicar");
    else {
      toast.success("Evento duplicado");
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
    }
  }

  async function deleteEvent(id: string) {
    if (!confirm("Eliminar este evento? Esta ação não pode ser desfeita.")) return;
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) toast.error("Erro ao eliminar");
    else {
      toast.success("Evento eliminado");
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-black">Eventos</h1>
        <Link
          to="/admin/eventos/novo"
          className="flex items-center gap-2 rounded-full bg-lift-ink px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus size={16} /> Novo evento
        </Link>
      </div>

      {isLoading && <p className="mt-8 text-lift-ink/50">A carregar…</p>}

      <div className="mt-6 overflow-hidden rounded-2xl border border-lift-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-lift-paper text-lift-ink/60">
            <tr>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lift-line">
            {(events ?? []).map((event) => (
              <tr key={event.id}>
                <td className="px-4 py-3 font-medium">
                  <Link to={`/admin/eventos/${event.id}/editar`} className="hover:text-lift-primary">
                    {event.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-lift-ink/60">
                  {new Date(event.event_date).toLocaleDateString("pt-MZ")}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={event.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    {event.status === "published" ? (
                      <IconButton title="Ocultar" onClick={() => updateStatus(event.id, "hidden")}>
                        <EyeOff size={16} />
                      </IconButton>
                    ) : (
                      <IconButton title="Publicar" onClick={() => updateStatus(event.id, "published")}>
                        <Eye size={16} />
                      </IconButton>
                    )}
                    <IconButton title="Duplicar" onClick={() => duplicateEvent(event)}>
                      <Copy size={16} />
                    </IconButton>
                    <IconButton title="Eliminar" onClick={() => deleteEvent(event.id)}>
                      <Trash2 size={16} className="text-lift-danger" />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!isLoading && (events ?? []).length === 0 && (
          <p className="p-6 text-lift-ink/50">Ainda não há eventos criados.</p>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: EventStatus }) {
  const map: Record<EventStatus, string> = {
    draft: "bg-gray-100 text-gray-600",
    published: "bg-lift-success/10 text-lift-success",
    hidden: "bg-yellow-100 text-yellow-700",
    cancelled: "bg-red-100 text-red-600",
    completed: "bg-blue-100 text-blue-600",
  };
  const labels: Record<EventStatus, string> = {
    draft: "Rascunho",
    published: "Publicado",
    hidden: "Oculto",
    cancelled: "Cancelado",
    completed: "Concluído",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${map[status]}`}>{labels[status]}</span>;
}

function IconButton({
  children,
  title,
  onClick,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
}) {
  return (
    <button title={title} onClick={onClick} className="rounded-lg border border-lift-line p-1.5 hover:bg-lift-paper">
      {children}
    </button>
  );
}
