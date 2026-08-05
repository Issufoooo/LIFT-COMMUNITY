import { useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { Search, Calendar, MapPin } from "lucide-react";
import { usePublishedEvents } from "../api/useEvents";

export default function EventsListPage() {
  const { data: events, isLoading } = usePublishedEvents();
  const [query, setQuery] = useState("");

  const filtered = (events ?? []).filter((e) =>
    e.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-3xl font-black">Eventos</h1>
      <p className="mt-2 text-lift-ink/60">Todas as corridas e eventos LIFT ativos.</p>

      <div className="relative mt-6 max-w-sm">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-lift-ink/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pesquisar evento…"
          className="w-full rounded-full border border-lift-line bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-lift-primary"
        />
      </div>

      {isLoading && <p className="mt-10 text-lift-ink/50">A carregar…</p>}

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((event) => (
          <Link
            key={event.id}
            to={`/eventos/${event.slug}`}
            className="overflow-hidden rounded-2xl border border-lift-line bg-white transition hover:shadow-lg"
          >
            <div className="aspect-[4/3] w-full bg-lift-line">
              {event.coverImageUrl && (
                <img src={event.coverImageUrl} alt={event.title} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="p-5">
              <h3 className="font-display text-lg font-bold">{event.title}</h3>
              <div className="mt-2 flex items-center gap-2 text-sm text-lift-ink/60">
                <Calendar size={14} />
                {format(new Date(event.eventDate), "d MMM yyyy", { locale: pt })}
              </div>
              {event.locationName && (
                <div className="mt-1 flex items-center gap-2 text-sm text-lift-ink/60">
                  <MapPin size={14} />
                  {event.locationName}
                </div>
              )}
              <p className="mt-3 font-semibold text-lift-primary">
                {event.priceEvent.toLocaleString("pt-MZ")} MT
              </p>
            </div>
          </Link>
        ))}

        {!isLoading && filtered.length === 0 && (
          <p className="col-span-full text-lift-ink/50">Nenhum evento encontrado.</p>
        )}
      </div>
    </div>
  );
}
