// src/data/pacientes.ts
import { supabase } from "@/lib/supabase";

export type Paciente = {
  id: string;
  nome: string;
  idade: number;
  sexo: "Feminino" | "Masculino" | "Outro";
  tags: string[];
  ultimaConsulta: string;                 // string formatada para UI
  status: "regular" | "pendente";
};

function mapRow(r: any): Paciente {
  return {
    id: r.id,
    nome: r.nome,
    idade: r.idade,
    sexo: r.sexo,
    tags: r.tags ?? [],
    ultimaConsulta: r.ultima_consulta
      ? new Date(r.ultima_consulta).toLocaleDateString()
      : "—",
    status: r.status,
  };
}

export async function listPacientes(): Promise<Paciente[]> {
  const { data, error } = await supabase
    .from("pacientes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function getPacienteById(id: string): Promise<Paciente | undefined> {
  const { data, error } = await supabase
    .from("pacientes")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapRow(data) : undefined;
}

export async function addPaciente(
  input: Omit<Paciente, "id" | "ultimaConsulta">
): Promise<Paciente> {
  const payload = {
    nome: input.nome,
    idade: input.idade,
    sexo: input.sexo,
    tags: input.tags ?? [],
    status: input.status ?? "regular",
    ultima_consulta: null,
  };

  const { data, error } = await supabase
    .from("pacientes")
    .insert(payload)
    .select("*")
    .single();

  if (error) throw error;
  return mapRow(data);
}
