// Tipos gerados automaticamente pelo Supabase CLI.
// Depois de aplicar as migrations, gera os tipos reais com:
//
//   supabase gen types typescript --project-id <o-teu-project-id> > src/lib/supabase/database.types.ts
//
// Este ficheiro é um placeholder mínimo para o projeto compilar antes
// disso — substituir pelo output real do comando acima.
export type Database = {
  public: {
    Tables: Record<string, { Row: any; Insert: any; Update: any }>;
  };
};
