// src/pages/PatientDetails.tsx
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getPacienteById } from "@/data/pacientes";
import { Card } from "@/components/ui/card";
import { UserRound, ArrowLeft } from "lucide-react";

export default function PatientDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const { data: paciente, isLoading, error } = useQuery({
    queryKey: ["paciente", id],
    queryFn: () => getPacienteById(id!),
    enabled: !!id,
  });

  if (isLoading) return <div className="p-6">Carregando…</div>;
  if (error) return <div className="p-6 text-destructive">Erro ao carregar paciente.</div>;
  if (!paciente) {
    return (
      <div className="p-6 space-y-4">
        <Link to="/pacientes" className="inline-flex items-center gap-2 text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
        <div className="text-muted-foreground">Paciente não encontrado.</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <Link to="/pacientes" className="inline-flex items-center gap-2 text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
      </div>

      {/* Cabeçalho */}
      <Card className="p-6 glass-card">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
            <UserRound className="w-7 h-7 text-primary" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-dm-sans font-bold">{paciente.nome}</h1>
            <div className="text-muted-foreground text-sm">
              {paciente.idade} anos · {paciente.sexo}
              {paciente.tags.length ? <> · {paciente.tags.join(", ")}</> : null}
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs ${
              paciente.status === "regular"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {paciente.status === "regular" ? "Regular" : "Pendente"}
          </span>
        </div>
      </Card>

      {/* Conteúdo */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informações básicas */}
        <Card className="p-6 glass-card lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Informações</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <li><span className="text-muted-foreground">Nome:</span> {paciente.nome}</li>
            <li><span className="text-muted-foreground">Idade:</span> {paciente.idade} anos</li>
            <li><span className="text-muted-foreground">Sexo:</span> {paciente.sexo}</li>
            <li><span className="text-muted-foreground">Última consulta:</span> {paciente.ultimaConsulta}</li>
            <li className="sm:col-span-2"><span className="text-muted-foreground">Tags:</span> {paciente.tags.length ? paciente.tags.join(", ") : "—"}</li>
          </ul>
        </Card>

        {/* Ações rápidas */}
        <Card className="p-6 glass-card">
          <h3 className="text-lg font-semibold mb-4">Ações</h3>
          <div className="space-y-3">
            <button className="w-full h-10 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition">Iniciar consulta</button>
            <button className="w-full h-10 rounded-xl border hover:bg-muted transition">Adicionar anotação</button>
            <button className="w-full h-10 rounded-xl border hover:bg-muted transition">Solicitar exame</button>
          </div>
        </Card>
      </div>
    </div>
  );
}
