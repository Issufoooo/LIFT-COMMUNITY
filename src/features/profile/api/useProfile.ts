import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/features/auth/AuthProvider";
import type { PaymentStatus, TicketType, TshirtSize } from "@/types/domain";

export interface MyRegistration {
  id: string;
  eventTitle: string;
  eventDate: string;
  ticketType: TicketType;
  tshirtSize?: TshirtSize;
  paymentStatus: PaymentStatus;
  qrCode: string;
}

export function useMyRegistrations() {
  const { session } = useAuth();

  return useQuery({
    queryKey: ["my-registrations", session?.user.id],
    enabled: !!session,
    queryFn: async (): Promise<MyRegistration[]> => {
      const { data, error } = await supabase
        .from("event_registrations")
        .select("id, ticket_type, tshirt_size, payment_status, qr_code, events(title, event_date)")
        .eq("user_id", session!.user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return (data ?? []).map((row: any) => ({
        id: row.id,
        eventTitle: row.events?.title ?? "Evento",
        eventDate: row.events?.event_date,
        ticketType: row.ticket_type,
        tshirtSize: row.tshirt_size,
        paymentStatus: row.payment_status,
        qrCode: row.qr_code,
      }));
    },
  });
}
