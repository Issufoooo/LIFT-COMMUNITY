import { Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthProvider";

/**
 * Painel Operacional — usado por staff no dia do evento (check-in).
 * Propositadamente minimalista: ecrã cheio, poucos cliques, boa
 * usabilidade em telemóvel/tablet com luz solar direta.
 */
export default function OperationsLayout() {
  const { profile, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-lift-ink text-white">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <p className="font-display text-lg font-black">LIFT · Operações</p>
        <div className="flex items-center gap-3 text-sm text-white/70">
          <span>{profile?.name}</span>
          <button onClick={signOut} className="underline">
            Sair
          </button>
        </div>
      </header>
      <main className="px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
