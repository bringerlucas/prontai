import { useMemo, useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  User2,
  Search,
} from "lucide-react";

/* -----------------------------------------------------------------------------
   MOCK
----------------------------------------------------------------------------- */

type Status = "agendado" | "em_andamento" | "pendente" | "finalizado";
type Evento = {
  id: string;
  paciente: string;
  idade?: number;
  especialidade: string;
  dataInicio: string;
  dataFim: string;
  status: Status;
};

const mockEventos: Evento[] = [
  {
    id: "1",
    paciente: "Maria Silva",
    idade: 36,
    especialidade: "Rotina",
    dataInicio: isoForToday(9, 0),
    dataFim: isoForToday(9, 30),
    status: "agendado",
  },
  {
    id: "2",
    paciente: "João Santos",
    idade: 62,
    especialidade: "Cardiologia",
    dataInicio: isoForToday(10, 30),
    dataFim: isoForToday(11, 10),
    status: "em_andamento",
  },
  {
    id: "3",
    paciente: "Ana Costa",
    idade: 29,
    especialidade: "Primeira consulta",
    dataInicio: isoForToday(14, 0),
    dataFim: isoForToday(14, 40),
    status: "agendado",
  },
  {
    id: "4",
    paciente: "Carlos Oliveira",
    idade: 55,
    especialidade: "Neurologia",
    dataInicio: isoForToday(15, 30),
    dataFim: isoForToday(16, 0),
    status: "pendente",
  },
];

/* -----------------------------------------------------------------------------
   HELPERS
----------------------------------------------------------------------------- */

function isoForToday(h: number, m: number) {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}
function startOfWeek(date: Date) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // seg=0
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}
function addDays(date: Date, n: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}
function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function formatDay(d: Date) {
  return d.toLocaleDateString("pt-BR", { day: "2-digit" });
}
function formatMonthTitle(d: Date) {
  return d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}
function formatWeekTitle(d: Date) {
  const start = startOfWeek(d);
  const end = addDays(start, 6);
  return `${start.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  })} – ${end.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })}`;
}
function formatHour(d: Date) {
  return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

/* -----------------------------------------------------------------------------
   STATUS → CORES
----------------------------------------------------------------------------- */

const statusUI: Record<
  Status,
  { badge: string; text: string; border: string; chip: string }
> = {
  agendado: {
    badge: "bg-[#E7F0FF] text-[#1B64F2] border border-[#CFE0FF]",
    text: "Agendado",
    border: "border-l-4 border-[#1B64F2]",
    chip: "bg-[#E7F0FF] text-[#1B64F2] border-[#CFE0FF]",
  },
  em_andamento: {
    badge: "bg-[#FFF4E5] text-[#B86800] border border-[#FFE4BF]",
    text: "Em andamento",
    border: "border-l-4 border-[#FFA319]",
    chip: "bg-[#FFF4E5] text-[#B86800] border-[#FFE4BF]",
  },
  pendente: {
    badge: "bg-[#EEF2F5] text-[#5C6672] border border-[#DDE4EA]",
    text: "Pendente",
    border: "border-l-4 border-[#94A3B8]",
    chip: "bg-[#EEF2F5] text-[#5C6672] border-[#DDE4EA]",
  },
  finalizado: {
    badge: "bg-[#EAF7ED] text-[#2E7D32] border border-[#CDEFD4]",
    text: "Finalizado",
    border: "border-l-4 border-[#34C759]",
    chip: "bg-[#EAF7ED] text-[#2E7D32] border-[#CDEFD4]",
  },
};

function StatusBadge({ status }: { status: Status }) {
  const s = statusUI[status];
  return (
    <span
      className={`px-2.5 py-1 text-xs rounded-full ${s.badge} whitespace-nowrap`}
    >
      {s.text}
    </span>
  );
}

/* -----------------------------------------------------------------------------
   COMPONENTE
----------------------------------------------------------------------------- */

type View = "mes" | "semana" | "dia" | "lista";

export default function Agenda() {
  const [view, setView] = useState<View>("dia");
  const [cursor, setCursor] = useState<Date>(new Date());
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<"todos" | Status>("todos");
  const [filtroEsp, setFiltroEsp] = useState<string>("todas");

  const eventos = useMemo(() => {
    return mockEventos.filter((e) => {
      const matchBusca =
        !busca ||
        e.paciente.toLowerCase().includes(busca.toLowerCase()) ||
        e.especialidade.toLowerCase().includes(busca.toLowerCase());
      const matchStatus = filtroStatus === "todos" || e.status === filtroStatus;
      const matchEsp = filtroEsp === "todas" || e.especialidade === filtroEsp;
      return matchBusca && matchStatus && matchEsp;
    });
  }, [busca, filtroStatus, filtroEsp]);

  const hoje = new Date();

  const title =
    view === "mes"
      ? formatMonthTitle(cursor)
      : view === "semana"
      ? formatWeekTitle(cursor)
      : cursor.toLocaleDateString("pt-BR", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
        });

  function goPrev() {
    const d = new Date(cursor);
    if (view === "mes") d.setMonth(d.getMonth() - 1);
    else if (view === "semana") d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCursor(d);
  }
  function goNext() {
    const d = new Date(cursor);
    if (view === "mes") d.setMonth(d.getMonth() + 1);
    else if (view === "semana") d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCursor(d);
  }
  function goToday() {
    setCursor(new Date());
  }

  const especialidades = Array.from(new Set(mockEventos.map((e) => e.especialidade)));

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-dm-sans font-bold text-card-foreground">
            Agenda Médica
          </h1>
          <p className="text-muted-foreground">
            Visual limpo, intuitivo e dinâmico para seus compromissos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={goToday}>
            Hoje
          </Button>
          <Button variant="outline" size="icon" onClick={goPrev} aria-label="Anterior">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goNext} aria-label="Próximo">
            <ChevronRight className="h-4 w-4" />
          </Button>

          <div className="w-48">
            <Select value={view} onValueChange={(v) => setView(v as View)}>
              <SelectTrigger>
                <SelectValue placeholder="Visualização" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dia">Dia</SelectItem>
                <SelectItem value="semana">Semana</SelectItem>
                <SelectItem value="mes">Mês</SelectItem>
                <SelectItem value="lista">Lista</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button className="ml-2">
            <Plus className="mr-2 h-4 w-4" />
            Nova Consulta
          </Button>
        </div>
      </div>

      {/* Subheader */}
      <Card className="glass-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xl font-semibold">{title}</div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9 w-60"
              placeholder="Buscar paciente, especialidade…"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <Select value={filtroStatus} onValueChange={(v) => setFiltroStatus(v as any)}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os status</SelectItem>
              <SelectItem value="agendado">Agendado</SelectItem>
              <SelectItem value="em_andamento">Em andamento</SelectItem>
              <SelectItem value="pendente">Pendente</SelectItem>
              <SelectItem value="finalizado">Finalizado</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filtroEsp} onValueChange={(v) => setFiltroEsp(v)}>
            <SelectTrigger className="w-52">
              <SelectValue placeholder="Especialidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as especialidades</SelectItem>
              {especialidades.map((esp) => (
                <SelectItem key={esp} value={esp}>
                  {esp}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Calendar + Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-6 gap-6">
        {/* Sidebar */}
        <div className="xl:col-span-2 space-y-6">
          <Card className="glass-card p-6">
            <h3 className="text-lg font-semibold mb-3">Resumo</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <KPI label="Total Hoje" value="4" icon={CalendarDays} />
              <KPI label="Em Andamento" value="1" icon={Clock} />
              <KPI label="Agendados" value="2" icon={User2} />
              <KPI label="Finalizados" value="0" icon={User2} />
            </div>
          </Card>

          <Card className="glass-card p-6">
            <h3 className="text-lg font-semibold mb-4">Legenda</h3>
            <div className="flex flex-wrap gap-2">
              <Legend text="Agendado" status="agendado" />
              <Legend text="Em andamento" status="em_andamento" />
              <Legend text="Pendente" status="pendente" />
              <Legend text="Finalizado" status="finalizado" />
            </div>
          </Card>

          <Card className="glass-card p-6">
            <h3 className="text-lg font-semibold mb-3">Atalhos</h3>
            <div className="flex flex-col gap-2">
              <Button variant="outline" className="justify-start">+ Consulta de Rotina</Button>
              <Button variant="outline" className="justify-start">+ Retorno</Button>
              <Button variant="outline" className="justify-start">+ Emergência</Button>
            </div>
          </Card>
        </div>

        {/* Calendar */}
        <div className="xl:col-span-4 space-y-6">
          <Card className="glass-card p-4 overflow-hidden">
            {view === "mes" && <MonthView cursor={cursor} hoje={hoje} eventos={eventos} />}
            {view === "semana" && <WeekView cursor={cursor} hoje={hoje} eventos={eventos} />}
            {view === "dia" && <DayView cursor={cursor} hoje={hoje} eventos={eventos} />}
            {view === "lista" && <ListView cursor={cursor} eventos={eventos} />}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* -----------------------------------------------------------------------------
   SUBS
----------------------------------------------------------------------------- */

function KPI({ label, value, icon: Icon }: { label: string; value: string; icon: any }) {
  return (
    <Card className="p-4 border-dashed bg-gradient-to-b from-white/60 to-white/20">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 grid place-items-center rounded-full bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-xl font-bold">{value}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      </div>
    </Card>
  );
}
function Legend({ text, status }: { text: string; status: Status }) {
  const s = statusUI[status];
  return <span className={`px-2.5 py-1 rounded-full text-xs border ${s.chip}`}>{text}</span>;
}

/* ---------------------- MÊS ------------------------------------------------ */

function MonthView({ cursor, hoje, eventos }: { cursor: Date; hoje: Date; eventos: Evento[] }) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const start = startOfWeek(first);
  const cells: Date[] = [];
  for (let i = 0; i < 42; i++) cells.push(addDays(start, i));

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 text-xs font-medium text-muted-foreground px-1">
        {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => (
          <div key={d} className="px-2 py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px rounded-lg overflow-hidden border border-border/60">
        {cells.map((day) => {
          const inMonth = day.getMonth() === cursor.getMonth();
          const isToday = sameDay(day, hoje);
          const dayEvents = eventos.filter((e) => sameDay(new Date(e.dataInicio), day));

          return (
            <div key={day.toISOString()} className={`min-h-28 bg-card p-2 relative ${!inMonth ? "opacity-50" : ""}`}>
              <div className="flex items-center justify-between">
                <div className={`h-7 w-7 grid place-items-center rounded-full text-sm ${isToday ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {formatDay(day)}
                </div>
              </div>

              <div className="mt-2 space-y-1">
                {dayEvents.slice(0, 3).map((e) => (
                  <div key={e.id} className="truncate rounded-md px-2 py-1 text-xs border bg-white/70">
                    <span className="font-medium">{e.paciente}</span>{" "}
                    <span className="text-muted-foreground">• {formatHour(new Date(e.dataInicio))}</span>
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-muted-foreground">+{dayEvents.length - 3} mais</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------- SEMANA -------------------------------------------- */

function WeekView({ cursor, hoje, eventos }: { cursor: Date; hoje: Date; eventos: Evento[] }) {
  const start = startOfWeek(cursor);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const hours = Array.from({ length: 12 }, (_, i) => 8 + i);

  return (
    <div className="overflow-auto">
      <div className="min-w-[900px]">
        <div className="grid grid-cols-[80px_repeat(7,1fr)]">
          <div />
          {days.map((d) => (
            <div key={d.toISOString()} className="px-2 py-2 text-sm font-medium">
              <div className={`inline-flex items-center gap-2 px-2 py-1 rounded-full ${sameDay(d, hoje) ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                <span>{d.toLocaleDateString("pt-BR", { weekday: "short" })}</span>
                <span>{formatDay(d)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-[80px_repeat(7,1fr)]">
          {/* horas */}
          <div className="border-r bg-gradient-to-b from-transparent via-muted/30 to-transparent">
            {hours.map((h, i) => (
              <div key={h} className={`h-16 border-b text-xs text-muted-foreground pr-2 flex items-start justify-end pt-1 ${i % 2 === 1 ? "bg-muted/20" : ""}`}>
                {String(h).padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {/* colunas de dias */}
          {days.map((d) => (
            <div key={d.toISOString()} className="border-r last:border-0 relative">
              {hours.map((h, i) => (
                <div key={h + "-" + i} className={`h-16 border-b ${i % 2 === 1 ? "bg-muted/10" : ""}`} />
              ))}

              {/* eventos */}
              <div className="absolute inset-0">
                {eventos
                  .filter((e) => sameDay(new Date(e.dataInicio), d))
                  .map((e) => (
                    <WeekEvent key={e.id} evt={e} />
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WeekEvent({ evt }: { evt: Evento }) {
  const start = new Date(evt.dataInicio);
  const end = new Date(evt.dataFim);
  const startMin = start.getHours() * 60 + start.getMinutes();
  const endMin = end.getHours() * 60 + end.getMinutes();
  const top = ((startMin - 8 * 60) / (11 * 60)) * 100; // 08–19
  const height = Math.max(10, ((endMin - startMin) / (11 * 60)) * 100);
  const s = statusUI[evt.status];

  return (
    <div
      className={`absolute left-1 right-1 rounded-md bg-white/90 shadow-sm hover:shadow-md transition ${s.border}`}
      style={{ top: `${top}%`, height: `${height}%` }}
    >
      <div className="p-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-medium truncate">{evt.paciente}</span>
          <StatusBadge status={evt.status} />
        </div>
        <div className="text-muted-foreground">
          {evt.especialidade} • {formatHour(start)}–{formatHour(end)}
        </div>
      </div>
    </div>
  );
}

/* ---------------------- DIA ------------------------------------------------ */

function DayView({ cursor, hoje, eventos }: { cursor: Date; hoje: Date; eventos: Evento[] }) {
  const hours = Array.from({ length: 12 }, (_, i) => 8 + i);
  const dayEvents = eventos.filter((e) => sameDay(new Date(e.dataInicio), cursor));

  // linha “agora”
  const [nowPct, setNowPct] = useState<number | null>(null);
  useEffect(() => {
    function compute() {
      const now = new Date();
      if (!sameDay(now, cursor)) return setNowPct(null);
      const total = 11 * 60; // 08–19
      const min = now.getHours() * 60 + now.getMinutes() - 8 * 60;
      const pct = Math.min(100, Math.max(0, (min / total) * 100));
      setNowPct(pct);
    }
    compute();
    const id = setInterval(compute, 60000);
    return () => clearInterval(id);
  }, [cursor]);

  return (
    <div className="grid grid-cols-[280px_1fr] gap-4">
      {/* coluna esquerda: lista do dia */}
      <div className="pr-2">
        <h3 className="mb-3 text-lg font-semibold">
          Consultas de {sameDay(cursor, hoje) ? "Hoje" : cursor.toLocaleDateString("pt-BR", { weekday: "long" })}
        </h3>
        <div className="space-y-3">
          {dayEvents.length === 0 && (
            <Card className="p-4 text-sm text-muted-foreground">Nenhuma consulta.</Card>
          )}
          {dayEvents
            .sort((a, b) => +new Date(a.dataInicio) - +new Date(b.dataInicio))
            .map((e) => {
              const s = statusUI[e.status];
              return (
                <Card key={e.id} className={`p-4 hover:shadow-md transition ${s.border}`}>
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{e.paciente}</div>
                    <StatusBadge status={e.status} />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {e.especialidade} • {formatHour(new Date(e.dataInicio))} – {formatHour(new Date(e.dataFim))}
                  </div>
                </Card>
              );
            })}
        </div>
      </div>

      {/* grade direita: timeline */}
      <div className="relative">
        {hours.map((h, i) => (
          <div key={h} className={`h-16 border-b relative ${i % 2 === 1 ? "bg-muted/10" : "bg-white"}`}>
            <div className="absolute -left-12 top-1 text-xs text-muted-foreground">
              {String(h).padStart(2, "0")}:00
            </div>
          </div>
        ))}

        {/* linha “agora” */}
        {nowPct !== null && (
          <div
            className="absolute left-0 right-0 h-[2px] bg-[#FF375F] shadow-[0_0_0_2px_rgba(255,55,95,0.15)]"
            style={{ top: `${nowPct}%` }}
          />
        )}

        {/* eventos posicionados */}
        <div className="absolute inset-0">
          {dayEvents.map((e) => (
            <WeekEvent key={e.id} evt={e} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------- LISTA --------------------------------------------- */

function ListView({ cursor, eventos }: { cursor: Date; eventos: Evento[] }) {
  const start = startOfWeek(cursor);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));

  return (
    <div className="space-y-6">
      {days.map((d) => {
        const ds = eventos
          .filter((e) => sameDay(new Date(e.dataInicio), d))
          .sort((a, b) => +new Date(a.dataInicio) - +new Date(b.dataInicio));

        return (
          <div key={d.toISOString()}>
            <div className="mb-2 text-sm font-semibold text-muted-foreground">
              {d.toLocaleDateString("pt-BR", {
                weekday: "long",
                day: "2-digit",
                month: "short",
              })}
            </div>
            {ds.length === 0 ? (
              <Card className="p-4 text-sm text-muted-foreground">Sem consultas.</Card>
            ) : (
              <div className="space-y-3">
                {ds.map((e) => {
                  const s = statusUI[e.status];
                  return (
                    <Card key={e.id} className={`p-4 hover:shadow-md transition ${s.border}`}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 grid place-items-center rounded-full bg-primary/10 text-primary text-sm font-semibold">
                            {e.paciente.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                          </div>
                          <div>
                            <div className="font-medium">{e.paciente}</div>
                            <div className="text-xs text-muted-foreground">{e.especialidade}</div>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatHour(new Date(e.dataInicio))}–{formatHour(new Date(e.dataFim))}
                        </div>
                        <StatusBadge status={e.status} />
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
