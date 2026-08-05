import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ShoppingBag,
  CreditCard,
  Bell,
  Trophy,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";

const sections = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/eventos", label: "Eventos", icon: CalendarDays },
  { to: "/admin/participantes", label: "Participantes", icon: Users },
  { to: "/admin/produtos", label: "Produtos", icon: ShoppingBag },
  { to: "/admin/pagamentos", label: "Pagamentos", icon: CreditCard },
  { to: "/admin/fidelidade", label: "Fidelidade", icon: Trophy },
  { to: "/admin/notificacoes", label: "Notificações", icon: Bell },
  { to: "/admin/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export default function AdminLayout() {
  const { profile, signOut } = useAuth();

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-lift-line bg-white px-3 py-6 md:flex">
        <p className="mb-6 px-3 font-display text-lg font-black">LIFT Admin</p>
        <nav className="flex flex-1 flex-col gap-1">
          {sections.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? "bg-lift-ink text-white" : "text-lift-ink/70 hover:bg-lift-line/50"
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-lift-line pt-3">
          <p className="px-3 text-xs text-lift-ink/50">{profile?.name}</p>
          <button
            onClick={signOut}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-lift-ink/60 hover:bg-lift-line/50"
          >
            <LogOut size={17} />
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 bg-lift-paper px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
