import { Routes, Route } from "react-router-dom";
import { RequireRole } from "@/features/auth/RequireRole";

// Portal Público
import PublicLayout from "@/components/layout/PublicLayout";
import HomePage from "@/features/events/pages/HomePage";
import EventsListPage from "@/features/events/pages/EventsListPage";
import EventDetailPage from "@/features/events/pages/EventDetailPage";
import CheckoutPage from "@/features/checkout/pages/CheckoutPage";
import StorePage from "@/features/store/pages/StorePage";
import LoginPage from "@/features/auth/pages/LoginPage";
import SignupPage from "@/features/auth/pages/SignupPage";

// Área do Participante
import ParticipantLayout from "@/components/layout/ParticipantLayout";
import DashboardPage from "@/features/profile/pages/DashboardPage";
import ProfilePage from "@/features/profile/pages/ProfilePage";
import MyTicketsPage from "@/features/profile/pages/MyTicketsPage";
import RankingPage from "@/features/loyalty/pages/RankingPage";

// Painel Operacional (staff — dia do evento)
import OperationsLayout from "@/components/layout/OperationsLayout";
import CheckinScannerPage from "@/features/operations/pages/CheckinScannerPage";

// Painel Administrativo
import AdminLayout from "@/components/layout/AdminLayout";
import AdminDashboardPage from "@/features/admin/pages/AdminDashboardPage";
import AdminEventsPage from "@/features/admin/pages/AdminEventsPage";
import AdminParticipantsPage from "@/features/admin/pages/AdminParticipantsPage";
import AdminEventFormPage from "@/features/admin/pages/AdminEventFormPage";

import NotFoundPage from "@/components/common/NotFoundPage";

export default function App() {
  return (
    <Routes>
      {/* ---------- PORTAL PÚBLICO ---------- */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/eventos" element={<EventsListPage />} />
        <Route path="/eventos/:slug" element={<EventDetailPage />} />
        <Route path="/eventos/:slug/checkout" element={<CheckoutPage />} />
        <Route path="/loja" element={<StorePage />} />
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="/registar" element={<SignupPage />} />
      </Route>

      {/* ---------- ÁREA DO PARTICIPANTE ---------- */}
      <Route element={<RequireRole allow={["participant", "staff", "admin", "super_admin"]} />}>
        <Route element={<ParticipantLayout />}>
          <Route path="/app" element={<DashboardPage />} />
          <Route path="/app/perfil" element={<ProfilePage />} />
          <Route path="/app/bilhetes" element={<MyTicketsPage />} />
          <Route path="/app/ranking" element={<RankingPage />} />
        </Route>
      </Route>

      {/* ---------- PAINEL OPERACIONAL (dia do evento) ---------- */}
      <Route element={<RequireRole allow={["staff", "admin", "super_admin"]} />}>
        <Route element={<OperationsLayout />}>
          <Route path="/operacoes/checkin" element={<CheckinScannerPage />} />
        </Route>
      </Route>

      {/* ---------- PAINEL ADMINISTRATIVO ---------- */}
      <Route element={<RequireRole allow={["admin", "super_admin"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/eventos" element={<AdminEventsPage />} />
          <Route path="/admin/eventos/novo" element={<AdminEventFormPage />} />
          <Route path="/admin/eventos/:id/editar" element={<AdminEventFormPage />} />
          <Route path="/admin/participantes" element={<AdminParticipantsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
