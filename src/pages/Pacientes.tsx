// src/pages/Pacientes.tsx
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Plus, Search, Filter, ChevronRight, UserRound } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addPaciente, listPacientes, Paciente } from "@/data/pacientes";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function Pacientes() {
  const qc = useQueryClient();
  const navigate = useNavigate();

  const { data: pacientes = [], isLoading, error } = useQuery({
    queryKey: ["pacientes"],
    queryFn: listPacientes,
  });

  // busca + filtros
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] =
    useState<"todos" | "pendentes" | "ultimos30" | "cronicos">("todos");

  // formulário
  const [abrirForm, setAbrirForm] = useState(false);
  const [novoNome, setNovoNome] = useState("");
  const [novoIdade, setNovoIdade] = useState<number | "">("");
  const [novoSexo, setNovoSexo] = useState<Paciente["sexo"]>("Feminino");

  const { mutateAsync: criarPaciente, isPending } = useMutation({
    mutationFn: (p: Omit<Paciente, "id" | "ultimaConsulta">) => addPaciente(p),
    onSuccess: async (created) => {
      await qc.invalidateQueries({ queryKey: ["pacientes"] });
      toast.success("Paciente criado");
      navigate(`/patients/${created.id}`);
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao criar"),
  });

  // Realtime opcional (habilite a tabela em Database → Replication → Realtime)
  useEffect(() => {
    const ch = supabase
      .channel("pacientes-list")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pacientes" },
        () => qc.invalidateQueries({ queryKey: ["pacientes"] })
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [qc]);

  const pacientesFiltrados = useMemo(() => {
    let data = pacientes.filter((p) =>
      p.nome.toLowerCase().includes(busca.trim().toLowerCase())
    );
    if (filtro === "pendentes") data = data.filter((p) => p.status === "pendente");
    else if (filtro === "cronicos") {
      const hasCronico = (tags: string[]) =>
        tags.map((t) => t.toLowerCase()).some((t) => t.includes("crôn") || t.includes("cron"));
      data = data.filter((p) => hasCronico(p.tags));
    } else if (filtro === "ultimos30") {
      data = data.slice(0, 2); // placeholder simples
    }
    return data;
  }, [pacientes, busca, filtro]);

  async function handleAdicionarPaciente() {
    if (!novoNome || !novoIdade) {
      alert("Preencha nome e idade.");
      return;
    }
    await criarPaciente({
      nome: novoNome,
      idade: Number(novoIdade),
      sexo: novoSexo,
      tags: ["Novo"],
      status: "regular",
    });
    setAbrirForm(false);
    setNovoNome(""); setNovoIdade(""); setNovoSexo("Feminino");
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Cabeçalho */}
      <div className="fade-in flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-dm-sans font-bold text-card-foreground mb-1">
            Pacientes
          </h1>
          <p className="text-muted-foreground">
            Gerencie sua base de pacientes, acesse prontuários e inicie consultas.
          </p>
        </div>

        <button
          onClick={() => setAbrirForm((s) => !s)}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 rounded-full hover:opacity-90 transition"
          aria-label="Adicionar paciente"
        >
          <Plus className="w-5 h-5" />
          Adicionar paciente
        </button>
      </div>

      {/* Busca + Filtros */}
      <Card className="p-4 glass-card">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, documento ou telefone…"
              className="h-12 w-full pl-10 pr-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex items-center gap-2">
            {(["todos","pendentes","ultimos30","cronicos"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setFiltro(k)}
                className={`px-4 py-2 rounded-full border ${
                  filtro === k ? "bg-primary text-primary-foreground" : "bg-background"
                }`}
              >
                {k === "todos" ? "Todos" : k === "pendentes" ? "Pendentes" : k === "ultimos30" ? "Últimos 30 dias" : "Crônicos"}
              </button>
            ))}
            <span className="hidden md:inline-flex items-center gap-2 px-3 py-2 text-muted-foreground">
              <Filter className="w-4 h-4" /> Filtros
            </span>
          </div>
        </div>
      </Card>

      {/* Formulário de novo paciente */}
      {abrirForm && (
        <Card className="p-5 glass-card">
          <h3 className="text-lg font-semibold mb-4">Novo paciente</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              placeholder="Nome completo"
              className="col-span-2 px-4 py-3 rounded-xl border bg-background"
            />
            <input
              type="number"
              value={novoIdade}
              onChange={(e) => setNovoIdade(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="Idade"
              className="px-4 py-3 rounded-xl border bg-background"
            />
            <select
              value={novoSexo}
              onChange={(e) => setNovoSexo(e.target.value as Paciente["sexo"])}
              className="px-4 py-3 rounded-xl border bg-background"
            >
              <option>Feminino</option>
              <option>Masculino</option>
              <option>Outro</option>
            </select>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button
              className="px-5 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition disabled:opacity-60"
              disabled={isPending}
              onClick={handleAdicionarPaciente}
            >
              {isPending ? "Salvando..." : "Salvar"}
            </button>
            <button className="px-5 py-3 rounded-xl border" onClick={() => setAbrirForm(false)}>
              Cancelar
            </button>
          </div>
        </Card>
      )}

      {/* Lista */}
      <Card className="p-0 glass-card overflow-hidden">
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-muted/30 text-sm font-medium text-muted-foreground">
          <span className="col-span-5">Paciente</span>
          <span className="col-span-2">Idade</span>
          <span className="col-span-2">Última consulta</span>
          <span className="col-span-2">Status</span>
          <span className="col-span-1 text-right">Ações</span>
        </div>

        {isLoading && <div className="p-6 text-muted-foreground">Carregando…</div>}
        {error && <div className="p-6 text-destructive">Erro ao carregar pacientes.</div>}

        <ul className="divide-y">
          {pacientesFiltrados.map((p) => (
            <li key={p.id} className="group">
              {/* Desktop */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 items-center">
                <div className="col-span-5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserRound className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium text-card-foreground">{p.nome}</div>
                    <div className="text-xs text-muted-foreground">
                      {p.sexo}{p.tags.length > 0 && " · " + p.tags.join(", ")}
                    </div>
                  </div>
                </div>
                <div className="col-span-2">{p.idade} anos</div>
                <div className="col-span-2">{p.ultimaConsulta}</div>
                <div className="col-span-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    p.status === "regular" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {p.status === "regular" ? "Regular" : "Pendente"}
                  </span>
                </div>
                <div className="col-span-1 flex justify-end">
                  <Link to={`/patients/${p.id}`} className="inline-flex items-center gap-1 text-primary hover:underline">
                    Abrir <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Mobile */}
              <div className="md:hidden p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserRound className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium">{p.nome}</div>
                    <div className="text-xs text-muted-foreground">{p.idade} anos · {p.sexo}</div>
                    <div className="text-xs text-muted-foreground mt-1">Última: {p.ultimaConsulta}</div>
                  </div>
                </div>
                <Link to={`/patients/${p.id}`} className="p-2 rounded-full bg-muted hover:bg-muted/60 transition" title="Abrir prontuário">
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </li>
          ))}

          {pacientesFiltrados.length === 0 && !isLoading && (
            <li className="p-8 text-center text-muted-foreground">Nenhum paciente encontrado.</li>
          )}
        </ul>
      </Card>
    </div>
  );
}
