import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import type { Product } from "@/types/domain";
import { ShoppingBag } from "lucide-react";

function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async (): Promise<Product[]> => {
      const { data, error } = await supabase.from("products").select("*").eq("active", true);
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: row.id,
        organizationId: row.organization_id,
        name: row.name,
        description: row.description,
        price: Number(row.price),
        stock: row.stock,
        imageUrl: row.image_url,
        category: row.category,
      }));
    },
  });
}

export default function StorePage() {
  const { data: products, isLoading } = useProducts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-3xl font-black">Loja LIFT</h1>
      <p className="mt-2 text-lift-ink/60">Camisetas, bonés e acessórios da comunidade.</p>

      {isLoading && <p className="mt-10 text-lift-ink/50">A carregar…</p>}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {(products ?? []).map((product) => (
          <div key={product.id} className="overflow-hidden rounded-2xl border border-lift-line bg-white">
            <div className="flex aspect-square items-center justify-center bg-lift-line">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <ShoppingBag className="text-lift-ink/30" size={40} />
              )}
            </div>
            <div className="p-4">
              <h3 className="font-semibold">{product.name}</h3>
              <p className="mt-1 font-bold text-lift-primary">
                {product.price.toLocaleString("pt-MZ")} MT
              </p>
              <button className="mt-3 w-full rounded-full bg-lift-ink py-2 text-sm font-semibold text-white">
                Adicionar ao carrinho
              </button>
            </div>
          </div>
        ))}

        {!isLoading && (products ?? []).length === 0 && (
          <p className="col-span-full text-lift-ink/50">Ainda sem produtos disponíveis.</p>
        )}
      </div>
    </div>
  );
}
