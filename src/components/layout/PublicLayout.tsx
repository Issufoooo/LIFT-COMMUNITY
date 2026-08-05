import { Link, Outlet, useNavigate } from "react-router-dom";
import { Menu, User, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";

export default function PublicLayout() {
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-lift-line bg-lift-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="font-display text-2xl font-black tracking-tight">
            LIFT
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link to="/eventos" className="text-sm font-medium hover:text-lift-primary">
              Eventos
            </Link>
            <Link to="/loja" className="text-sm font-medium hover:text-lift-primary">
              Loja
            </Link>
            <a href="#comunidade" className="text-sm font-medium hover:text-lift-primary">
              Comunidade
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/loja" className="p-2">
              <ShoppingBag size={20} />
            </Link>
            <button
              onClick={() => navigate(session ? "/app" : "/entrar")}
              className="hidden items-center gap-2 rounded-full bg-lift-ink px-4 py-2 text-sm font-semibold text-white md:flex"
            >
              <User size={16} />
              {session ? "A minha área" : "Entrar"}
            </button>
            <button className="p-2 md:hidden" onClick={() => setOpen((v) => !v)}>
              <Menu size={22} />
            </button>
          </div>
        </div>

        {open && (
          <div className="flex flex-col gap-3 border-t border-lift-line px-4 py-4 md:hidden">
            <Link to="/eventos" onClick={() => setOpen(false)}>Eventos</Link>
            <Link to="/loja" onClick={() => setOpen(false)}>Loja</Link>
            <Link to={session ? "/app" : "/entrar"} onClick={() => setOpen(false)}>
              {session ? "A minha área" : "Entrar"}
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-lift-line bg-lift-ink py-12 text-lift-paper">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <p className="font-display text-xl font-black">LIFT</p>
              <p className="mt-2 text-sm text-lift-paper/70">
                Comunidade e eventos desportivos em Moçambique.
              </p>
            </div>
            <FooterCol title="Plataforma" links={[["Eventos", "/eventos"], ["Loja", "/loja"]]} />
            <FooterCol title="Comunidade" links={[["Ranking", "/app/ranking"], ["FAQ", "#faq"]]} />
            <FooterCol title="Contacto" links={[["WhatsApp", "#whatsapp"], ["Instagram", "#"]]} />
          </div>
          <p className="mt-10 text-xs text-lift-paper/50">
            © {new Date().getFullYear()} LIFT Community Platform. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-lift-paper/90">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link to={href} className="text-sm text-lift-paper/60 hover:text-lift-paper">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
