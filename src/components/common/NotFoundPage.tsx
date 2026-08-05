import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <p className="font-display text-6xl font-black text-lift-primary">404</p>
      <p className="text-lift-ink/60">Esta página não existe.</p>
      <Link to="/" className="rounded-full bg-lift-ink px-6 py-2 text-sm font-semibold text-white">
        Voltar ao início
      </Link>
    </div>
  );
}
