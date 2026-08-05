import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { CheckCircle2, XCircle, WifiOff } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/features/auth/AuthProvider";

interface ScanResult {
  qrCode: string;
  status: "success" | "error" | "queued";
  message: string;
  at: number;
}

const OFFLINE_QUEUE_KEY = "lift_checkin_offline_queue";

export default function CheckinScannerPage() {
  const { profile } = useAuth();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [results, setResults] = useState<ScanResult[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queueSize, setQueueSize] = useState(getQueue().length);

  useEffect(() => {
    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 250 },
        (decodedText) => handleScan(decodedText),
        () => {},
      )
      .catch(() => {
        setResults((r) => [
          { qrCode: "", status: "error", message: "Câmara indisponível", at: Date.now() },
          ...r,
        ]);
      });

    const goOnline = () => {
      setIsOnline(true);
      flushOfflineQueue();
    };
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      scanner.stop().catch(() => {});
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleScan(qrCode: string) {
    // Debounce simples: evita processar o mesmo código várias vezes seguidas
    if (results[0]?.qrCode === qrCode && Date.now() - results[0].at < 4000) return;

    if (!navigator.onLine) {
      queueOffline(qrCode);
      setQueueSize(getQueue().length);
      setResults((r) => [
        { qrCode, status: "queued", message: "Sem rede — guardado para sincronizar", at: Date.now() },
        ...r,
      ]);
      return;
    }

    const { data, error } = await supabase
      .from("event_registrations")
      .update({ checked_in_at: new Date().toISOString(), checked_in_by: profile?.id })
      .eq("qr_code", qrCode)
      .is("checked_in_at", null)
      .eq("payment_status", "paid")
      .select()
      .single();

    if (error || !data) {
      setResults((r) => [
        { qrCode, status: "error", message: "QR Code inválido, já usado, ou pagamento pendente", at: Date.now() },
        ...r,
      ]);
      return;
    }

    setResults((r) => [{ qrCode, status: "success", message: "Check-in confirmado", at: Date.now() }, ...r]);
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-4 flex items-center justify-between rounded-xl bg-white/5 px-4 py-2 text-sm">
        <span className={isOnline ? "text-green-400" : "text-yellow-400"}>
          {isOnline ? "● Online" : "● Offline"}
        </span>
        {queueSize > 0 && (
          <span className="flex items-center gap-1 text-yellow-400">
            <WifiOff size={14} /> {queueSize} por sincronizar
          </span>
        )}
      </div>

      <div id="qr-reader" className="overflow-hidden rounded-2xl" />

      <div className="mt-6 space-y-2">
        {results.map((r) => (
          <div
            key={r.at}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 ${
              r.status === "success"
                ? "bg-green-500/10 text-green-400"
                : r.status === "queued"
                  ? "bg-yellow-500/10 text-yellow-400"
                  : "bg-red-500/10 text-red-400"
            }`}
          >
            {r.status === "success" ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
            <span className="text-sm">{r.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Fila offline (localStorage) ----
// Em conectividade fraca no local do evento, os check-ins ficam guardados
// localmente e sincronizam automaticamente assim que a rede voltar.
function getQueue(): string[] {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function queueOffline(qrCode: string) {
  const queue = getQueue();
  queue.push(qrCode);
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}

async function flushOfflineQueue() {
  const queue = getQueue();
  if (queue.length === 0) return;

  for (const qrCode of queue) {
    await supabase
      .from("event_registrations")
      .update({ checked_in_at: new Date().toISOString() })
      .eq("qr_code", qrCode)
      .is("checked_in_at", null)
      .eq("payment_status", "paid");
  }

  localStorage.removeItem(OFFLINE_QUEUE_KEY);
}
