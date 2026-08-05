import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/features/auth/AuthProvider";

interface EventFormData {
  title: string;
  slug: string;
  description: string;
  location_name: string;
  event_date: string;
  capacity: number;
  price_event: number;
  price_event_tshirt: number;
}

export default function AdminEventFormPage() {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset } = useForm<EventFormData>();

  useEffect(() => {
    if (!isEditing) return;
    supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (data) {
          reset({
            title: data.title,
            slug: data.slug,
            description: data.description ?? "",
            location_name: data.location_name ?? "",
            event_date: data.event_date?.slice(0, 16),
            capacity: data.capacity,
            price_event: Number(data.price_event),
            price_event_tshirt: data.price_event_tshirt ? Number(data.price_event_tshirt) : undefined,
          });
        }
      });
  }, [id, isEditing, reset]);

  async function onSubmit(formData: EventFormData) {
    setLoading(true);

    const payload = {
      ...formData,
      organization_id: profile!.organizationId,
      slug: formData.slug || slugify(formData.title),
    };

    const { error } = isEditing
      ? await supabase.from("events").update(payload).eq("id", id)
      : await supabase.from("events").insert({ ...payload, status: "draft" });

    setLoading(false);

    if (error) {
      toast.error("Erro ao guardar evento");
      return;
    }

    toast.success(isEditing ? "Evento atualizado" : "Evento criado como rascunho");
    navigate("/admin/eventos");
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-black">{isEditing ? "Editar evento" : "Novo evento"}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4 rounded-2xl border border-lift-line bg-white p-6">
        <Field label="Título">
          <input {...register("title", { required: true })} className="input" />
        </Field>
        <Field label="Slug (URL)">
          <input {...register("slug")} placeholder="ex: corrida-maputo-2026" className="input" />
        </Field>
        <Field label="Descrição">
          <textarea {...register("description")} rows={4} className="input" />
        </Field>
        <Field label="Local">
          <input {...register("location_name")} className="input" />
        </Field>
        <Field label="Data e hora">
          <input type="datetime-local" {...register("event_date", { required: true })} className="input" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Capacidade">
            <input type="number" {...register("capacity")} className="input" />
          </Field>
          <Field label="Preço inscrição (MT)">
            <input type="number" step="0.01" {...register("price_event", { required: true })} className="input" />
          </Field>
        </div>
        <Field label="Preço inscrição + camiseta (MT) — opcional">
          <input type="number" step="0.01" {...register("price_event_tshirt")} className="input" />
        </Field>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-lift-primary py-3 font-semibold text-white disabled:opacity-60"
        >
          {loading ? "A guardar…" : "Guardar"}
        </button>
      </form>
    </div>
  );
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}
