import { useAuth } from "@/features/auth/AuthProvider";
import { connectStrava } from "@/features/strava/api/strava";

export default function ProfilePage() {
  const { profile } = useAuth();

  return (
    <div className="max-w-lg">
      <h1 className="font-display text-2xl font-black">Perfil</h1>

      <div className="mt-6 space-y-4 rounded-2xl border border-lift-line bg-white p-6">
        <Field label="Nome" value={profile?.name} />
        <Field label="Telefone" value={profile?.phone ?? "—"} />
        <Field label="Cidade" value={profile?.city ?? "—"} />
      </div>

      <div className="mt-6 rounded-2xl border border-lift-line bg-white p-6">
        <h2 className="font-semibold">Strava</h2>
        <p className="mt-1 text-sm text-lift-ink/60">
          Liga o teu Strava para importar automaticamente as tuas atividades e ganhar XP.
        </p>
        {profile?.stravaAthleteId ? (
          <span className="mt-3 inline-block rounded-full bg-lift-success/10 px-3 py-1 text-xs font-semibold text-lift-success">
            Ligado
          </span>
        ) : (
          <button
            onClick={connectStrava}
            className="mt-3 rounded-full bg-[#FC4C02] px-5 py-2 text-sm font-semibold text-white"
          >
            Ligar Strava
          </button>
        )}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-lift-ink/50">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
