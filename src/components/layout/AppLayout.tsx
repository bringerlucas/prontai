import { Outlet } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopCapsuleActions } from "@/components/medical/TopCapsuleActions";
import { NotificationBell } from "@/features/notifications/NotificationsPanel";

export function AppLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-16 flex items-center justify-between px-6 border-b border-border/50 bg-card/50 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-dm-sans font-semibold text-gradient">
                ProntAI
              </h2>
            </div>
            {/* 🔔 Sino + ações do topo */}
            <div className="flex items-center gap-3">
              <NotificationBell />
              <TopCapsuleActions />
            </div>
          </header>
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
