import { useParams, Link } from "react-router-dom";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { Calendar, MapPin, Users } from "lucide-react";
import { useEventBySlug } from "../api/useEvents";

export default function EventDetailPage() {
  const { slug } = useParams();
  const { data: event, isLoading } = useEventBySlug(slug);

  if (isLoading) return <p className="mx-auto max-w-4xl px-4 py-12 text-lift-ink/50">A carregar…</p>;
  if (!event) return <p className="mx-auto max-w-4xl px-4 py-12">Evento não encontrado.</p>;

  return (
    <div>
      <div className="aspect-[21/9] w-full bg-lift-line">
        {event.coverImageUrl && (
          <img src={event.coverImageUrl} alt={event.title} className="h-full w-full object-cover" />
        )}
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-display text-3xl font-black md:text-4xl">{event.title}</h1>

        <div className="mt-4 flex flex-wrap gap-6 text-sm text-lift-ink/70">
          <div className="flex items-center gap-2">
            <Calendar size={16} />
            {format(new Date(event.eventDate), "EEEE, d 'de' MMMM 'de' yyyy", { locale: pt })}
          </div>
          {event.locationName && (
            <div className="flex items-center gap-2">
              <MapPin size={16} />
              {event.locationName}
            </div>
          )}
          {event.capacity && (
            <div className="flex items-center gap-2">
              <Users size={16} />
              {event.registeredCount ?? 0} / {event.capacity} inscritos
            </div>
          )}
        </div>

        {event.description && (
          <p className="mt-6 whitespace-pre-line text-lift-ink/80">{event.description}</p>
        )}

        <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-lift-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-lift-ink/60">A partir de</p>
            <p className="font-display text-2xl font-black">
              {event.priceEvent.toLocaleString("pt-MZ")} MT
            </p>
          </div>
          <Link
            to={`/eventos/${event.slug}/checkout`}
            className="rounded-full bg-lift-primary px-8 py-3 text-center font-semibold text-white"
          >
            Inscrever-me
          </Link>
        </div>
      </div>
    </div>
  );
}
