import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthProvider";

export default function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await signUp(email, password, name);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="mx-auto max-w-sm px-4 py-24 text-center">
        <p className="font-display text-xl font-black">Confirma o teu email</p>
        <p className="mt-2 text-sm text-lift-ink/60">
          Enviámos um link de confirmação para {email}. Depois de confirmares, já podes entrar.
        </p>
        <button onClick={() => navigate("/entrar")} className="mt-6 text-sm font-semibold text-lift-primary">
          Ir para o login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4 py-12">
      <h1 className="font-display text-2xl font-black">Criar conta</h1>
      <p className="mt-1 text-sm text-lift-ink/60">Junta-te à comunidade LIFT.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <input
          required
          placeholder="Nome completo"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input"
        />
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
          minLength={6}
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
          {loading ? "A criar…" : "Criar conta"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-lift-ink/60">
        Já tens conta?{" "}
        <Link to="/entrar" className="font-semibold text-lift-primary">
          Entra
        </Link>
      </p>
    </div>
  );
}
