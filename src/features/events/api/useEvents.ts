import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import type { LiftEvent } from "@/types/domain";

function mapEvent(row: Record<string, unknown>): LiftEvent {
  return {
    id: row.id as string,
    organizationId: row.organization_id as string,
    title: row.title as string,
    slug: row.slug as string,
    description: row.description as string | undefined,
    coverImageUrl: row.cover_image_url as string | undefined,
    locationName: row.location_name as string | undefined,
    locationLat: row.location_lat as number | undefined,
    locationLng: row.location_lng as number | undefined,
    eventDate: row.event_date as string,
    capacity: row.capacity as number | undefined,
    priceEvent: Number(row.price_event),
    priceEventTshirt: row.price_event_tshirt ? Number(row.price_event_tshirt) : undefined,
    status: row.status as LiftEvent["status"],
  };
}

export function usePublishedEvents() {
  return useQuery({
    queryKey: ["events", "published"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("status", "published")
        .order("event_date", { ascending: true });
      if (error) throw error;
      return (data ?? []).map(mapEvent);
    },
  });
}

export function useEventBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: ["events", "slug", slug],
    enabled: !!slug,
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("*").eq("slug", slug!).single();
      if (error) throw error;
      return mapEvent(data);
    },
  });
}
