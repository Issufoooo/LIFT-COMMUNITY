import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { usePublishedEvents } from "../api/useEvents";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

export default function HomePage() {
  const { data: events, isLoading } = usePublishedEvents();
  const nextEvents = (events ?? []).slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-20 md:py-28">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-lift-primary">
          Comunidade desportiva de Moçambique
        </p>
        <h1 className="max-w-3xl font-display text-4xl font-black leading-tight md:text-6xl">
          Corre. Regista. Sobe de nível.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-lift-ink/70">
          A LIFT junta os eventos desportivos de Moçambique numa só plataforma —
          inscrições, camisetas, Strava, ranking e muito mais.
        </p>
        <div className="mt-8 flex gap-4">
          <Link
            to="/eventos"
            className="flex items-center gap-2 rounded-full bg-lift-primary px-6 py-3 font-semibold text-white"
          >
            Ver eventos <ArrowRight size={18} />
          </Link>
          <a href="#comunidade" className="rounded-full border border-lift-ink px-6 py-3 font-semibold">
            Sobre a LIFT
          </a>
        </div>
      </section>

      {/* Próximos eventos */}
      <section className="border-t border-lift-line bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-display text-2xl font-black">Próximos eventos</h2>
            <Link to="/eventos" className="text-sm font-semibold text-lift-primary">
              Ver todos →
            </Link>
          </div>

          {isLoading && <p className="text-lift-ink/50">A carregar eventos…</p>}

          <div className="grid gap-6 md:grid-cols-3">
            {nextEvents.map((event) => (
              <Link
                key={event.id}
                to={`/eventos/${event.slug}`}
                className="group overflow-hidden rounded-2xl border border-lift-line bg-lift-paper transition hover:shadow-lg"
              >
                <div className="aspect-[4/3] w-full bg-lift-line">
                  {event.coverImageUrl && (
                    <img
                      src={event.coverImageUrl}
                      alt={event.title}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold">{event.title}</h3>
                  <div className="mt-2 flex items-center gap-2 text-sm text-lift-ink/60">
                    <Calendar size={14} />
                    {format(new Date(event.eventDate), "d 'de' MMMM, yyyy", { locale: pt })}
                  </div>
                  {event.locationName && (
                    <div className="mt-1 flex items-center gap-2 text-sm text-lift-ink/60">
                      <MapPin size={14} />
                      {event.locationName}
                    </div>
                  )}
                </div>
              </Link>
            ))}

            {!isLoading && nextEvents.length === 0 && (
              <p className="col-span-3 text-lift-ink/50">
                Ainda não há eventos publicados. Volta em breve!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Comunidade */}
      <section id="comunidade" className="py-16">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h2 className="font-display text-2xl font-black">Mais do que eventos, uma comunidade</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lift-ink/70">
            Liga o Strava, acumula XP a cada corrida, sobe no ranking e desbloqueia
            badges. A LIFT acompanha-te evento após evento.
          </p>
        </div>
      </section>
    </div>
  );
}
