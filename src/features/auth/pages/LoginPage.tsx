import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthProvider";

export default function LoginPage() {
  const { signInWithPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await signInWithPassword(email, password);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    const redirectTo = (location.state as { redirectTo?: string } | null)?.redirectTo ?? "/app";
    navigate(redirectTo);
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4 py-12">
      <h1 className="font-display text-2xl font-black">Entrar</h1>
      <p className="mt-1 text-sm text-lift-ink/60">Acede à tua conta LIFT.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input"
        />
        <input
          type="password"
          required
          placeholder="Palavra-passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input"
        />
        {error && <p className="text-sm text-lift-danger">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-lift-primary py-3 font-semibold text-white disabled:opacity-60"
        >
          {loading ? "A entrar…" : "Entrar"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-lift-ink/60">
        Ainda não tens conta?{" "}
        <Link to="/registar" className="font-semibold text-lift-primary">
          Regista-te
        </Link>
      </p>
    </div>
  );
}
