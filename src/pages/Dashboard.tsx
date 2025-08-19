// src/pages/Dashboard.tsx
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { MiniWeekCalendar } from "@/components/medical/MiniWeekCalendar";
import { UpcomingListItem } from "@/components/medical/UpcomingListItem";
import { PrimaryPillButton } from "@/components/medical/PrimaryPillButton";
import { SessionRecordCard } from "@/components/medical/SessionRecordCard";
import {
  Plus,
  TrendingUp,
  Clock,
  CheckCircle2,
  Users,
  Search,
  Sparkles,
  ChevronRight,
  Mic,
  CalendarCheck2,
  Stethoscope,
  ClipboardCheck,
  Check,
} from "lucide-react";

// ------------------- MOCK DATA -------------------
const upcomingAppointments = [
  { patientName: "Maria Silva", specialty: "Consulta de Rotina", time: "09:00", date: "Hoje", status: "agendado" as const },
  { patientName: "João Santos", specialty: "Retorno - Cardiologia", time: "10:30", date: "Hoje", status: "em_andamento" as const },
  { patientName: "Ana Costa", specialty: "Primeira Consulta", time: "14:00", date: "24 Ago", status: "agendado" as const },
];

const recentRecords = [
  { title: "Consulta - Maria Silva", doctorName: "Dr. João Silva", patientName: "Maria Silva", duration: "15:32", date: "17 Ago 2024" },
  { title: "Retorno - João Santos", doctorName: "Dr. João Silva", patientName: "João Santos", duration: "12:18", date: "16 Ago 2024" },
];

const productivitySparkline = [8, 11, 9, 12, 10, 13, 15, 12, 14, 16, 15, 18];

// ------------------- PEQUENOS WIDGETS -------------------
function Sparkline({ values, width = 220, height = 56 }: { values: number[]; width?: number; height?: number }) {
  const { d } = useMemo(() => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const step = width / (values.length - 1 || 1);
    const norm = (v: number) => height - ((v - min) / (max - min || 1)) * height;
    const points = values.map((v, i) => `${i * step},${norm(v)}`).join(" ");
    return { d: `M ${points}` };
  }, [values, width, height]);

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline points={d.replace("M ", "")} fill="none" stroke="currentColor" strokeWidth={2} className="text-primary" />
    </svg>
  );
}

function Radial({ value }: { value: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const off = c - (value / 100) * c;
  return (
    <div className="relative h-16 w-16">
      <svg viewBox="0 0 64 64" className="h-16 w-16">
        <circle cx="32" cy="32" r={r} strokeWidth="8" className="text-muted" stroke="currentColor" opacity={0.25} fill="none" />
        <circle
          cx="32"
          cy="32"
          r={r}
          strokeWidth="8"
          className="text-primary"
          stroke="currentColor"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={off}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-sm font-semibold">{value}%</div>
    </div>
  );
}

function TinyBar({ pct }: { pct: number }) {
  return (
    <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
      <div className="h-full bg-primary transition-[width] duration-700" style={{ width: `${pct}%` }} />
    </div>
  );
}

// ------------------- DASHBOARD -------------------
export default function Dashboard() {
  const [q, setQ] = useState("");
  const [tasks, setTasks] = useState([
    { id: "t1", label: "Assinar 3 evoluções", done: false },
    { id: "t2", label: "Revisar retorno do João", done: true },
    { id: "t3", label: "Enviar atestado para Maria", done: false },
  ]);

  const kpis = [
    { title: "Consultas Hoje", value: "8", subtitle: "+2 vs ontem", icon: Users, accent: "bg-primary/10 text-primary" },
    { title: "Tempo Médio", value: "14:25", subtitle: "-2 min vs média", icon: Clock, accent: "bg-emerald-100 text-emerald-700" },
    { title: "Notas Assinadas", value: "95%", subtitle: "+5% vs semana", icon: CheckCircle2, accent: "bg-amber-100 text-amber-700" },
    { title: "Eficiência", value: "92%", subtitle: "Meta: 90%", icon: TrendingUp, accent: "bg-blue-100 text-blue-700" },
  ];

  const signedPct = 95;
  const occupancyPct = 78;

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header + Comandos Rápidos */}
      <div className="fade-in flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-dm-sans font-bold text-card-foreground mb-1">
            Olá, Dr. João Silva! <span className="opacity-80">Que bom ter você de volta</span> 🙌
          </h1>
          <p className="text-muted-foreground">Sua central com agenda, registros e insights do ProntAI.</p>
        </div>

        {/* Grupo de ações do topo — alturas padronizadas */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          {/* Busca */}
          <div className="relative w-full sm:w-[380px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar paciente, consulta ou documento…"
              className="h-12 w-full pl-10 pr-3 rounded-xl border bg-background/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 text-sm"
            />
          </div>

          {/* Comando rápido */}
          <button
            className="h-12 shrink-0 inline-flex items-center gap-2 px-4 rounded-xl border bg-background hover:bg-muted transition text-sm"
            aria-label="Abrir comando rápido"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="hidden sm:inline">Comando rápido</span>
          </button>

          {/* CTA principal */}
          <div className="shrink-0">
            <PrimaryPillButton size="large" icon={Plus}>
              Agendar nova consulta
            </PrimaryPillButton>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 fade-in">
        {kpis.map((kpi, i) => (
          <Card key={i} className="p-5 rounded-2xl glass-card hover:shadow-elevated transition-all duration-300">
            <div className="flex items-start justify-between">
              <div className={`h-10 w-10 grid place-items-center rounded-xl ${kpi.accent}`}>
                <kpi.icon className="h-5 w-5" />
              </div>
              {kpi.title === "Eficiência" ? <Radial value={92} /> : null}
            </div>
            <div className="mt-3">
              <div className="text-2xl leading-none font-dm-sans font-bold">{kpi.value}</div>
              <div className="text-sm text-muted-foreground">{kpi.title}</div>
              <div className="text-[12px] mt-1 text-emerald-600">{kpi.subtitle}</div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* COLUNA PRINCIPAL */}
        <div className="xl:col-span-2 space-y-6">
          {/* Linha de tempo do dia */}
          <Card className="p-6 rounded-2xl glass-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-dm-sans font-semibold">Linha do tempo — Hoje</h3>
              <button className="text-primary text-sm inline-flex items-center gap-1 hover:underline">
                Ver agenda <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="relative pl-6">
              {/* trilho vertical */}
              <div className="absolute left-[14px] top-2 bottom-2 w-[2px] bg-muted" />
              <TimelineItem time="08:45" title="Chegada de Maria Silva" subtitle="Recepção confirmou presença" icon={<CalendarCheck2 className="h-4 w-4 text-primary" />} />
              <TimelineItem time="09:00" title="Consulta — Maria Silva" subtitle="Em sala 1 · Rotina" icon={<Stethoscope className="h-4 w-4 text-blue-600" />} active />
              <TimelineItem time="10:30" title="Retorno — João Santos" subtitle="Cardiologia" icon={<Stethoscope className="h-4 w-4 text-blue-600" />} />
              <TimelineItem time="13:00" title="Anotações pendentes" subtitle="2 evoluções para assinar" icon={<ClipboardCheck className="h-4 w-4 text-amber-600" />} />
            </div>
          </Card>

          {/* Registros recentes */}
          <Card className="p-6 rounded-2xl glass-card">
            <h3 className="text-xl font-dm-sans font-semibold mb-4">Registros Recentes</h3>
            <div className="space-y-3">
              {recentRecords.map((record, index) => (
                <SessionRecordCard key={index} {...record} onPlay={() => console.log("play:", record.title)} />
              ))}
            </div>
          </Card>
        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">
          {/* Calendário compacto */}
          <div className="scale-in">
            <MiniWeekCalendar />
          </div>

          {/* Próximos compromissos */}
          <Card className="p-6 rounded-2xl glass-card">
            <h3 className="text-xl font-dm-sans font-semibold mb-4">Próximos Compromissos</h3>
            <div className="space-y-3">
              {upcomingAppointments.map((a, i) => (
                <UpcomingListItem key={i} {...a} />
              ))}
            </div>
          </Card>

          {/* Produtividade + ocupação */}
          <Card className="p-6 rounded-2xl glass-card">
            <h3 className="text-xl font-dm-sans font-semibold mb-3">Produtividade</h3>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Registros/dia (últimas 2 semanas)</div>
                <Sparkline values={productivitySparkline} />
              </div>
              <Radial value={signedPct} />
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1 text-sm">
                <span>Ocupação de agenda</span>
                <span className="text-muted-foreground">{occupancyPct}%</span>
              </div>
              <TinyBar pct={occupancyPct} />
            </div>
          </Card>

          {/* Tarefas rápidas */}
          <Card className="p-6 rounded-2xl glass-card">
            <h3 className="text-xl font-dm-sans font-semibold mb-3">Tarefas rápidas</h3>
            <ul className="space-y-2">
              {tasks.map((t) => (
                <li key={t.id} className="flex items-center gap-3">
                  <button
                    onClick={() => setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                    className={`h-5 w-5 rounded border grid place-items-center ${
                      t.done ? "bg-primary text-primary-foreground" : "bg-background"
                    }`}
                    aria-label="marcar tarefa"
                  >
                    {t.done ? <Check className="h-3 w-3" /> : null}
                  </button>
                  <span className={`text-sm ${t.done ? "line-through text-muted-foreground" : ""}`}>{t.label}</span>
                </li>
              ))}
            </ul>
            <button className="mt-3 text-primary text-sm inline-flex items-center gap-1 hover:underline">
              Nova tarefa <Plus className="h-4 w-4" />
            </button>
          </Card>

          {/* Assistente de voz */}
          <Card className="p-5 rounded-2xl glass-card flex items-center justify-between">
            <div>
              <div className="font-medium">Assistente ProntAI</div>
              <div className="text-sm text-muted-foreground">Dicte evoluções ou pedidos com a sua voz</div>
            </div>
            <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition">
              <Mic className="h-4 w-4" /> Gravar
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Item da timeline
function TimelineItem({
  time,
  title,
  subtitle,
  icon,
  active = false,
}: {
  time: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  active?: boolean;
}) {
  return (
    <div className="relative pl-8 py-3">
      {/* ponto + ícone centralizados verticalmente */}
      <div className={`absolute left-1.5 top-3 h-3 w-3 rounded-full ${active ? "bg-primary" : "bg-muted-foreground/40"}`} />
      <div className="absolute left-5 -translate-x-1/2 top-[6px]">{icon}</div>

      <div className="text-xs text-muted-foreground leading-none mb-1">{time}</div>
      <div className="font-medium">{title}</div>
      {subtitle ? <div className="text-sm text-muted-foreground">{subtitle}</div> : null}
    </div>
  );
}
