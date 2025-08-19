// src/App.tsx
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { NotificationsProvider } from "@/features/notifications/NotificationsContext";

// Páginas
import Dashboard from "./pages/Dashboard";
import Agenda from "./pages/Agenda";
import Gravar from "./pages/Gravar";
import Pacientes from "./pages/Pacientes";
import Relatorios from "./pages/Relatorios";
import NotFound from "./pages/NotFound";
import Ajustes from "./pages/Ajustes";

// Detalhes do paciente
import PatientDetailsPage from "./pages/PatientDetails";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <NotificationsProvider>
        <Toaster />
        <Sonner />

        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AppLayout />}>
              {/* / */}
              <Route index element={<Dashboard />} />

              {/* existentes */}
              <Route path="agenda" element={<Agenda />} />
              <Route path="gravar" element={<Gravar />} />

              {/* lista de pacientes */}
              <Route path="pacientes" element={<Pacientes />} />
              <Route path="patients" element={<Pacientes />} />

              {/* páginas individuais de paciente */}
              <Route path="pacientes/:id" element={<PatientDetailsPage />} />
              <Route path="patients/:id" element={<PatientDetailsPage />} />

              {/* demais páginas */}
              <Route path="relatorios" element={<Relatorios />} />
              <Route path="Relatorios" element={<Relatorios />} />
              <Route path="ajustes" element={<Ajustes />} />
            </Route>

            {/* catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </NotificationsProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
