import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Home,
  CalendarDays,
  Mic,
  Users,
  BarChart3,
  Settings,
  HelpCircle,
  Flag,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// normaliza caminhos (evita problemas com acentos/maiúsculas)
function normalizePath(p: string) {
  return decodeURI(p).toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

type Item = {
  label: string;
  to: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  end?: boolean;
};

const NAV_ITEMS: Item[] = [
  { label: "Dashboard", to: "/", icon: Home, end: true },
  { label: "Agenda", to: "/agenda", icon: CalendarDays },
  { label: "Gravar", to: "/gravar", icon: Mic },
  { label: "Pacientes", to: "/pacientes", icon: Users },
  { label: "Relatórios", to: "/relatorios", icon: BarChart3 },
  { label: "Ajustes", to: "/ajustes", icon: Settings },
];

export function AppSidebar() {
  const [expanded, setExpanded] = useState<boolean>(() => {
    return localStorage.getItem("prontai_sidebar_expanded") === "1";
  });
  useEffect(() => {
    localStorage.setItem("prontai_sidebar_expanded", expanded ? "1" : "0");
  }, [expanded]);

  // atalho ⌘/Ctrl + B
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setExpanded((v) => !v);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const location = useLocation();
  const current = normalizePath(location.pathname);

  const asideClass = useMemo(
    () =>
      [
        "sticky top-0 h-screen shrink-0",
        "w-24", // rail fixo
        "px-3 py-4",
        "border-r border-border/50",
        "bg-card/60 backdrop-blur-xl",
        "shadow-[0_4px_24px_rgba(0,0,0,0.06)]",
        "transition-all duration-300",
      ].join(" "),
    []
  );

  return (
    <aside className={asideClass} aria-label="Barra lateral">
      <div className="flex h-full flex-col items-center">
        {/* Logo */}
        <div className="mt-2 flex flex-col items-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-white shadow-md">
            <FileText className="h-5 w-5" />
          </div>
          <div className="mt-3 text-xs font-semibold text-foreground">ProntAI</div>
          <div className="text-[10px] text-muted-foreground">Assistente</div>
        </div>

        {/* Navegação — ícones redondos empilhados */}
        <nav className="mt-8 flex-1 flex flex-col items-center gap-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              normalizePath(item.to) === "/"
                ? current === "/"
                : current.startsWith(normalizePath(item.to));

            const baseBtn =
              "relative flex items-center justify-center h-14 w-14 rounded-full border transition-all";
            const idle =
              "bg-background/95 text-foreground/80 hover:bg-muted border-border/60 hover:shadow";
            const active =
              "bg-primary text-primary-foreground border-primary/70 shadow-lg ring-4 ring-primary/20";

            return (
              <Tooltip key={item.to} delayDuration={0}>
                <TooltipTrigger asChild>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    aria-label={item.label}
                    className={[baseBtn, isActive ? active : idle].join(" ")}
                  >
                    <Icon className="h-6 w-6" />

                    {/* label flutuante quando expandido */}
                    {expanded && (
                      <span
                        className={[
                          "absolute left-[64px] whitespace-nowrap",
                          "px-3 py-1 rounded-full text-sm",
                          "border bg-background/95 text-foreground/90",
                          "shadow-sm",
                        ].join(" ")}
                      >
                        {item.label}
                      </span>
                    )}
                  </NavLink>
                </TooltipTrigger>
                {!expanded && <TooltipContent side="right">{item.label}</TooltipContent>}
              </Tooltip>
            );
          })}
        </nav>

        {/* Rodapé */}
        <div className="mb-3 flex w-full flex-col items-center gap-3">
          <div className="flex flex-col items-center gap-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-border/60 bg-background/95 text-foreground/80 hover:bg-muted transition"
                  onClick={() => alert("Central de ajuda (placeholder)")}
                  aria-label="Ajuda"
                >
                  <HelpCircle className="h-5 w-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Ajuda</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-border/60 bg-background/95 text-foreground/80 hover:bg-muted transition"
                  onClick={() => alert("Enviar feedback (placeholder)")}
                  aria-label="Feedback"
                >
                  <Flag className="h-5 w-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Feedback</TooltipContent>
            </Tooltip>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="mt-1 flex h-12 w-12 items-center justify-center rounded-full border border-border/60 bg-background/95 text-foreground/80 hover:bg-muted transition"
                onClick={() => setExpanded((v) => !v)}
                aria-label={expanded ? "Recolher labels" : "Mostrar labels"}
                title="Atalho: ⌘/Ctrl + B"
              >
                {expanded ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">{expanded ? "Recolher" : "Expandir"}</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </aside>
  );
}

// também exporta como default para quem importar default
export default AppSidebar;
