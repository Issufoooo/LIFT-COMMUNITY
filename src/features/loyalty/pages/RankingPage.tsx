import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/features/auth/AuthProvider";
import { Trophy } from "lucide-react";

function useRanking() {
  return useQuery({
    queryKey: ["ranking"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, name, city, xp, level")
        .order("xp", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export default function RankingPage() {
  const { data: ranking, isLoading } = useRanking();
  const { profile } = useAuth();

  return (
    <div>
      <h1 className="font-display text-2xl font-black">Ranking</h1>
      <p className="mt-1 text-lift-ink/60">Os atletas com mais XP na comunidade LIFT.</p>

      {isLoading && <p className="mt-8 text-lift-ink/50">A carregar…</p>}

      <div className="mt-6 divide-y divide-lift-line rounded-2xl border border-lift-line bg-white">
        {(ranking ?? []).map((row, i) => (
          <div
            key={row.id}
            className={`flex items-center justify-between px-5 py-3 ${
              row.id === profile?.id ? "bg-lift-primary/5" : ""
            }`}
          >
            <div className="flex items-center gap-4">
              <span className={`w-6 text-center font-bold ${i < 3 ? "text-lift-primary" : "text-lift-ink/40"}`}>
                {i + 1}
              </span>
              <div>
                <p className="font-semibold">{row.name}</p>
                {row.city && <p className="text-xs text-lift-ink/50">{row.city}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2 font-bold">
              <Trophy size={16} className="text-lift-primary" />
              {row.xp} XP
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
