import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  CalendarDays,
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  Clock,
  CheckCircle2,
  Download,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

/** ---------- Tipos ---------- */
type DiaSerie = { date: string; consultas: number; assinadas: number; pendentes: number; tempoMedioMin: number };
type CidCount = { cid: string; count: number };
type MixTipo = { tipo: string; value: number };

/** ---------- Helpers ---------- */
const fmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" });

function genSerieDias(nDias: number): DiaSerie[] {
  const hoje = new Date();
  const arr: DiaSerie[] = [];
  for (let i = nDias - 1; i >= 0; i--) {
    const d = new Date(hoje);
    d.setDate(d.getDate() - i);
    const consultas = Math.max(0, Math.round(8 + Math.sin(i / 3) * 3 + (Math.random() * 4 - 2)));
    const assinadas = Math.round(consultas * (0.85 + Math.random() * 0.1));
    const pendentes = Math.max(0, consultas - assinadas);
    const tempoMedioMin = Math.round(12 + Math.random() * 6); // 12–18min
    arr.push({
      date: fmt.format(d),
      consultas,
      assinadas,
      pendentes,
      tempoMedioMin,
    });
  }
  return arr;
}

function genCIDTop(): CidCount[] {
  const base = [
    { cid: "J00", count: 18 }, // resfriado
    { cid: "R51", count: 12 }, // cefaleia
    { cid: "I10", count: 9 },  // hipertensão
    { cid: "K21", count: 7 },  // DRGE
    { cid: "M54", count: 6 },  // dorsalgia
  ];
  // ruído leve
  return base.map((x) => ({ ...x, count: Math.max(1, x.count + Math.round(Math.random() * 4 - 2)) }));
}

function genMixTipos(): MixTipo[] {
  const base = [
    { tipo: "Rotina", value: 46 },
    { tipo: "Retorno", value: 28 },
    { tipo: "Agudo", value: 16 },
    { tipo: "Tele", value: 10 },
  ];
  return base;
}

const COLORS = ["#2563eb", "#22c55e", "#f59e0b", "#ef4444", "#7c3aed"];

/** CSV simples para exportar agregados */
function downloadCSV(rows: Record<string, any>[], filename: string) {
  const headers = Object.keys(rows[0] ?? {});
  const csv = [
    headers.join(";"),
    ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(";")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/** ---------- Página ---------- */
export default function Relatorios() {
  const [periodo, setPeriodo] = useState<"7" | "30" | "90">("30");
  const [view, setView] = useState<"dia" | "semana">("dia"); // só visual, não agrega de fato

  // Dados (mock por enquanto)
  const serieDias = useMemo(() => genSerieDias(Number(periodo)), [periodo]);
  const topCid = useMemo(() => genCIDTop(), [periodo]);
  const mixTipos = useMemo(() => genMixTipos(), [periodo]);

  // KPIs
  const totalConsultas = useMemo(
    () => serieDias.reduce((acc, d) => acc + d.consultas, 0),
    [serieDias]
  );
  const mediaTempo = useMemo(
    () =>
      Math.round(
        serieDias.reduce((acc, d) => acc + d.tempoMedioMin, 0) / Math.max(1, serieDias.length)
      ),
    [serieDias]
  );
  const totalAssinadas = useMemo(
    () => serieDias.reduce((acc, d) => acc + d.assinadas, 0),
    [serieDias]
  );
  const pctAssinadas = Math.round((totalAssinadas / Math.max(1, totalConsultas)) * 100);
  const eficiencia = useMemo(() => {
    // proxy simples: (assinadas/consultas)* (18 / mediaTempo) * 100
    const fatorTempo = 18 / Math.max(10, mediaTempo);
    return Math.min(100, Math.round((totalAssinadas / Math.max(1, totalConsultas)) * 100 * fatorTempo));
  }, [totalAssinadas, totalConsultas, mediaTempo]);

  // Insights rápidos
  const insights: string[] = useMemo(() => {
    const pico = [...serieDias].sort((a, b) => b.consultas - a.consultas)[0];
    const piorAssinatura = [...serieDias].sort(
      (a, b) => a.assinadas / a.consultas - b.assinadas / b.consultas
    )[0];
    const msg1 = pico ? `Pico de atendimentos em ${pico.date} (${pico.consultas}).` : "";
    const msg2 = piorAssinatura
      ? `Menor % de notas assinadas em ${piorAssinatura.date} (${Math.round(
          (piorAssinatura.assinadas / Math.max(1, piorAssinatura.consultas)) * 100
        )}%).`
      : "";
    const msg3 =
      mediaTempo > 16
        ? "Tempo médio acima do ideal (>16 min). Considere templates/snippets."
        : "Tempo médio saudável. Mantenha boas práticas.";
    return [msg1, msg2, msg3].filter(Boolean);
  }, [serieDias, mediaTempo]);

  // Exportações
  const exportKpis = () => {
    downloadCSV(
      [
        {
          periodo: `${periodo} dias`,
          totalConsultas,
          mediaTempoMin: mediaTempo,
          pctAssinadas,
          eficiencia,
        },
      ],
      `kpis_${periodo}d.csv`
    );
  };
  const exportSerie = () => downloadCSV(serieDias as any, `serie_${periodo}d.csv`);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Cabeçalho */}
      <div className="fade-in flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-dm-sans font-bold text-card-foreground mb-1">
            Relatórios
          </h1>
          <p className="text-muted-foreground">
            Acompanhe produtividade, eficiência e qualidade da documentação.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-2 py-1 rounded-full border bg-background">
            <CalendarDays className="w-4 h-4 text-muted-foreground" />
            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value as any)}
              className="bg-transparent py-2 pl-1 pr-2 text-sm focus:outline-none"
              aria-label="Selecionar período"
            >
              <option value="7">Últimos 7 dias</option>
              <option value="30">Últimos 30 dias</option>
              <option value="90">Últimos 90 dias</option>
            </select>
          </div>

          <div className="hidden md:flex items-center gap-1 px-2 py-1 rounded-full border bg-background">
            <span className="text-xs px-2 py-1 rounded-full cursor-pointer select-none"
              onClick={() => setView("dia")}
              style={{ background: view === "dia" ? "var(--primary)" : "transparent", color: view === "dia" ? "white" : "inherit" }}>
              Por dia
            </span>
            <span className="text-xs px-2 py-1 rounded-full cursor-pointer select-none"
              onClick={() => setView("semana")}
              style={{ background: view === "semana" ? "var(--primary)" : "transparent", color: view === "semana" ? "white" : "inherit" }}>
              Por semana
            </span>
          </div>

          <button
            onClick={exportKpis}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border hover:bg-muted transition"
            title="Exportar KPIs em CSV"
          >
            <Download className="w-4 h-4" /> Exportar KPIs
          </button>
          <button
            onClick={exportSerie}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border hover:bg-muted transition"
            title="Exportar série diária em CSV"
          >
            <Download className="w-4 h-4" /> Exportar Série
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 fade-in">
        <Card className="p-6 glass-card">
          <div className="flex items-center justify-between">
            <h3 className="text-sm text-muted-foreground">Consultas no período</h3>
            <BarChart3 className="w-5 h-5 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold">{totalConsultas}</p>
        </Card>

        <Card className="p-6 glass-card">
          <div className="flex items-center justify-between">
            <h3 className="text-sm text-muted-foreground">Tempo médio</h3>
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold">{mediaTempo} min</p>
        </Card>

        <Card className="p-6 glass-card">
          <div className="flex items-center justify-between">
            <h3 className="text-sm text-muted-foreground">% notas assinadas</h3>
            <CheckCircle2 className="w-5 h-5 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold">{pctAssinadas}%</p>
        </Card>

        <Card className="p-6 glass-card">
          <div className="flex items-center justify-between">
            <h3 className="text-sm text-muted-foreground">Eficiência</h3>
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold">{eficiencia}%</p>
        </Card>
      </div>

      {/* Linha: Consultas / Assinadas / Pendentes */}
      <Card className="p-6 glass-card">
        <h3 className="text-lg font-semibold mb-4">Volume diário</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={serieDias}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="consultas" name="Consultas" stroke="#2563eb" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="assinadas" name="Assinadas" stroke="#22c55e" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="pendentes" name="Pendentes" stroke="#f59e0b" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Barras: Top CID-10 */}
        <Card className="p-6 glass-card">
          <h3 className="text-lg font-semibold mb-4">Top CID-10</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCid}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="cid" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" name="Atendimentos" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Pizza: Mix de tipos */}
        <Card className="p-6 glass-card">
          <h3 className="text-lg font-semibold mb-4">Mix de tipos de consulta</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip />
                <Legend />
                <Pie data={mixTipos} dataKey="value" nameKey="tipo" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {mixTipos.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Insights rápidos */}
      <Card className="p-6 glass-card">
        <h3 className="text-lg font-semibold mb-4">Insights</h3>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {insights.map((i, idx) => (
            <li key={idx} className="p-4 rounded-xl border bg-background">
              {i}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
