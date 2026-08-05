import { NavLink, Outlet } from "react-router-dom";
import { Home, Ticket, Trophy, UserCircle, LogOut } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";

const links = [
  { to: "/app", label: "Início", icon: Home, end: true },
  { to: "/app/bilhetes", label: "Os meus bilhetes", icon: Ticket },
  { to: "/app/ranking", label: "Ranking", icon: Trophy },
  { to: "/app/perfil", label: "Perfil", icon: UserCircle },
];

export default function ParticipantLayout() {
  const { profile, signOut } = useAuth();

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-lift-line px-4 py-8 md:flex">
        <div className="mb-8 px-2">
          <p className="font-display text-lg font-black">LIFT</p>
          {profile && (
            <p className="mt-1 text-xs text-lift-ink/60">
              Nível {profile.level} · {profile.xp} XP
            </p>
          )}
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? "bg-lift-primary text-white" : "text-lift-ink/70 hover:bg-lift-line/50"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={signOut}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-lift-ink/60 hover:bg-lift-line/50"
        >
          <LogOut size={18} />
          Sair
        </button>
      </aside>

      <main className="flex-1 px-4 py-8 pb-24 md:pb-8">
        <Outlet />
      </main>

      {/* Nav mobile inferior */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-lift-line bg-lift-paper py-2 md:hidden">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1 text-[11px] ${
                isActive ? "text-lift-primary" : "text-lift-ink/60"
              }`
            }
          >
            <Icon size={20} />
            {label.split(" ")[0]}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
