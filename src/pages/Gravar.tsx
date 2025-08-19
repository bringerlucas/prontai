import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  Upload,
  Shield,
  BookmarkPlus,
  Sparkles,
  Wand2,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { PrimaryPillButton } from "@/components/medical/PrimaryPillButton";

type RecordingState =
  | "idle"
  | "arming"          // pré-checagem de microfone
  | "recording"
  | "paused"
  | "uploading"
  | "transcribing"
  | "generating"
  | "ready";

const patients = [
  { id: "1", name: "Maria Silva", age: 45 },
  { id: "2", name: "João Santos", age: 62 },
  { id: "3", name: "Ana Costa", age: 29 },
  { id: "4", name: "Carlos Oliveira", age: 55 },
];

export default function Gravar() {
  const [state, setState] = useState<RecordingState>("idle");
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [newPatientName, setNewPatientName] = useState("");
  const [showNewPatient, setShowNewPatient] = useState(false);

  // timer
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef<number | null>(null);

  // mic “nível” fake para animar o orb
  const [level, setLevel] = useState(0.2);
  useEffect(() => {
    if (state === "recording") {
      const id = window.setInterval(() => {
        // gera um número com inércia para suavizar
        setLevel((prev) => {
          const target = Math.random() * 1;
          return prev + (target - prev) * 0.25;
        });
      }, 100);
      return () => window.clearInterval(id);
    }
  }, [state]);

  // controla cronômetro
  useEffect(() => {
    if (state === "recording") {
      intervalRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000) as unknown as number;
    } else {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [state]);

  const durationStr = useMemo(() => {
    const mm = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const ss = (seconds % 60).toString().padStart(2, "0");
    return `${mm}:${ss}`;
  }, [seconds]);

  /** textos do estado */
  const stateLabel = useMemo(() => {
    switch (state) {
      case "idle":
        return "Pronto para gravar";
      case "arming":
        return "Verificando microfone…";
      case "recording":
        return "Gravando";
      case "paused":
        return "Pausado";
      case "uploading":
        return "Enviando áudio…";
      case "transcribing":
        return "Transcrevendo…";
      case "generating":
        return "Gerando Nota (SOAP)…";
      case "ready":
        return "Processamento concluído!";
    }
  }, [state]);

  const stateColor = useMemo(() => {
    switch (state) {
      case "recording":
        return "text-destructive";
      case "uploading":
      case "transcribing":
      case "generating":
      case "arming":
        return "text-warning";
      case "ready":
        return "text-success";
      default:
        return "text-primary";
    }
  }, [state]);

  /** handlers */
  const startArming = () => {
    if (!selectedPatient && !newPatientName) return;
    setState("arming");
    // simula checagem de microfone / permissões
    setTimeout(() => setState("recording"), 1200);
  };

  const pause = () => setState("paused");
  const resume = () => setState("recording");

  const stop = () => {
    setState("uploading");
    setTimeout(() => setState("transcribing"), 1800);
    setTimeout(() => setState("generating"), 4000);
    setTimeout(() => setState("ready"), 7000);
  };

  const addMarker = () => {
    // aqui você poderia enviar um marcador para o backend; por enquanto só um visual
    const el = document.getElementById("markers");
    if (!el) return;
    const tag = document.createElement("span");
    tag.className =
      "px-2 py-1 rounded-full text-xs bg-primary/15 text-primary border border-primary/30";
    tag.textContent = `Marcador • ${durationStr}`;
    el.prepend(tag);
  };

  /** componente: Orb animado (estilo Siri) */
  const VoiceOrb = () => {
    const isActive = state === "recording";
    const isProcessing = ["uploading", "transcribing", "generating", "arming"].includes(state);

    // raio base e fator de crescimento conforme o “level”
    const scale = isActive ? 1 + level * 0.35 : isProcessing ? 1.05 : 1;

    return (
      <div className="relative mx-auto flex flex-col items-center">
        {/* container do orb */}
        <div
          className="relative h-64 w-64 rounded-full grid place-items-center select-none"
          style={{ transition: "transform 150ms ease", transform: `scale(${scale})` }}
        >
          {/* anéis externos */}
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.35),transparent_60%)]" />
          <div className="absolute inset-0 rounded-full neon-ring-1" />
          <div className="absolute inset-0 rounded-full neon-ring-2" />

          {/* núcleo */}
          <button
            className={[
              "relative z-10 h-36 w-36 grid place-items-center rounded-full text-white shadow-xl",
              isActive
                ? "bg-destructive"
                : isProcessing
                ? "bg-primary/80"
                : "bg-gradient-to-br from-primary to-primary/70",
              isProcessing ? "animate-softpulse" : "",
            ].join(" ")}
            onClick={
              state === "idle" ? startArming : state === "recording" ? pause : state === "paused" ? resume : undefined
            }
            disabled={isProcessing || state === "ready"}
            aria-label="Controle do microfone"
            title="Toque para iniciar/pausar"
          >
            {state === "idle" && <Mic className="h-10 w-10" />}
            {state === "arming" && <Upload className="h-10 w-10" />}
            {state === "recording" && <MicOff className="h-10 w-10" />}
            {state === "paused" && <Play className="h-10 w-10" />}
            {isProcessing && state !== "arming" && <Upload className="h-10 w-10" />}
          </button>

          {/* glow central */}
          <div className="absolute h-28 w-28 rounded-full blur-2xl bg-primary/30" />

          {/* ondas orbitais (animações suaves) */}
          {isActive && <div className="absolute inset-0 rounded-full orbit orbit-a" />}
          {isActive && <div className="absolute inset-0 rounded-full orbit orbit-b" />}
        </div>

        {/* estado + cronômetro */}
        <div className="mt-4 text-center">
          <p className={`text-lg font-semibold ${stateColor}`}>{stateLabel}</p>
          {state === "recording" && (
            <p className="mt-1 text-3xl font-mono font-bold text-destructive">{durationStr}</p>
          )}
        </div>

        {/* controles */}
        {(state === "recording" || state === "paused") && (
          <div className="mt-5 flex gap-3">
            <Button variant="outline" onClick={state === "recording" ? pause : resume}>
              {state === "recording" ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
              {state === "recording" ? "Pausar" : "Continuar"}
            </Button>
            <Button variant="destructive" onClick={stop}>
              <Square className="mr-2 h-4 w-4" /> Finalizar
            </Button>
            <Button variant="secondary" onClick={addMarker}>
              <BookmarkPlus className="mr-2 h-4 w-4" />
              Marcar ponto
            </Button>
          </div>
        )}

        {state === "ready" && (
          <div className="mt-6">
            <PrimaryPillButton>
              Ver resultado (transcrição + SOAP)
            </PrimaryPillButton>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* CSS das animações (auto-contido) */}
      <style>{`
        @keyframes neonRotate {
          0% { transform: rotate(0deg) }
          100% { transform: rotate(360deg) }
        }
        @keyframes softpulse {
          0%, 100% { transform: scale(1) }
          50% { transform: scale(1.06) }
        }
        .animate-softpulse { animation: softpulse 2s ease-in-out infinite; }

        .neon-ring-1 {
          box-shadow: 0 0 60px rgba(59,130,246,0.35) inset, 0 0 40px rgba(59,130,246,0.35);
          border: 1px solid rgba(59,130,246,0.25);
          filter: blur(0.2px);
        }
        .neon-ring-2 {
          border: 1px dashed rgba(99,102,241,0.45);
          animation: neonRotate 12s linear infinite;
        }
        .orbit {
          border: 2px solid rgba(59,130,246,0.28);
          filter: drop-shadow(0 0 12px rgba(59,130,246,.35));
        }
        .orbit-a { animation: neonRotate 10s linear infinite; }
        .orbit-b { animation: neonRotate 16s linear reverse infinite; }
      `}</style>

      {/* Header */}
      <div className="fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-dm-sans font-bold text-card-foreground">
              Gravar Consulta
            </h1>
            <p className="text-muted-foreground">
              Selecione o paciente, faça uma verificação rápida e inicie a gravação.
            </p>
          </div>
          <Badge className="bg-primary/10 text-primary border border-primary/30" variant="outline">
            <Shield className="mr-1 h-4 w-4" /> LGPD Ativa
          </Badge>
        </div>
      </div>

      {/* Layout principal */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Coluna 1 — seleção do paciente e pré-checagem */}
        <div className="xl:col-span-1 space-y-6">
          <Card className="p-6 glass-card space-y-4">
            <h3 className="text-lg font-semibold">Selecionar Paciente</h3>
            <div className="space-y-4">
              <div>
                <Label>Paciente</Label>
                <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um paciente" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} ({p.age} anos)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="text-center">
                <p className="mb-2 text-sm text-muted-foreground">ou</p>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowNewPatient((s) => !s)}
                >
                  Adicionar novo paciente
                </Button>
              </div>

              {showNewPatient && (
                <div className="rounded-lg bg-accent/50 p-4 space-y-2">
                  <Label htmlFor="np">Nome do Paciente</Label>
                  <Input
                    id="np"
                    placeholder="Digite o nome completo"
                    value={newPatientName}
                    onChange={(e) => setNewPatientName(e.target.value)}
                  />
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6 glass-card">
            <h3 className="mb-3 text-lg font-semibold">Pré-checagem rápida</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex items-center gap-3">
                  <Mic className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-sm font-medium">Microfone</p>
                    <p className="text-xs text-muted-foreground">
                      Nível atual simulado: {(level * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="border-success/40 text-success">
                  <CheckCircle2 className="mr-1 h-3 w-3" /> OK
                </Badge>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex items-center gap-3">
                  <Shield className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-sm font-medium">Criptografia</p>
                    <p className="text-xs text-muted-foreground">Conexão segura ativa</p>
                  </div>
                </div>
                <Badge variant="outline" className="border-success/40 text-success">
                  <CheckCircle2 className="mr-1 h-3 w-3" /> OK
                </Badge>
              </div>

              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-2 text-warning">
                  <AlertTriangle className="h-4 w-4" />
                  <p className="text-sm font-medium">Dica</p>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Para melhor qualidade, aproxime o dispositivo do paciente e evite ruídos ambientes.
                </p>
              </div>

              {state === "idle" && (
                <Button className="mt-2 w-full" onClick={startArming}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Iniciar verificação e gravar
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Coluna 2 — ORB + transcript/estado */}
        <div className="xl:col-span-2 space-y-6">
          <Card className="p-8 glass-card">
            <VoiceOrb />

            {/* dicas enquanto ocioso */}
            {state === "idle" && (
              <div className="mt-8 rounded-lg bg-accent/50 p-4">
                <h4 className="mb-2 font-semibold">Dicas para uma boa gravação</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Mantenha o dispositivo próximo durante a consulta</li>
                  <li>• Fale de forma clara e pausada</li>
                  <li>• Evite ruídos externos</li>
                  <li>• A transcrição e a nota SOAP serão geradas automaticamente</li>
                </ul>
              </div>
            )}

            {/* painel de progresso */}
            {["uploading", "transcribing", "generating", "arming"].includes(state) && (
              <div className="mt-8 rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <Upload className="h-5 w-5 text-warning animate-pulse" />
                  <div>
                    <p className="font-semibold">Processando sua gravação…</p>
                    <p className="text-sm text-muted-foreground">
                      Isso pode levar alguns segundos. Acompanhe o progresso abaixo.
                    </p>
                  </div>
                </div>
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-1/3 animate-[softpulse_1.8s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-primary to-primary/70" />
                </div>
                <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>Etapa atual: {stateLabel}</span>
                </div>
              </div>
            )}
          </Card>

          {/* Transcript ao vivo + marcadores */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 p-6 glass-card">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Transcrição ao vivo</h3>
                <Badge variant="outline" className="border-primary/40 text-primary">
                  <Wand2 className="mr-1 h-3 w-3" /> Auto-pontuação
                </Badge>
              </div>
              <div className="h-40 overflow-auto rounded-md border p-3 text-sm leading-relaxed text-muted-foreground">
                {/* placeholder de transcript */}
                {state === "recording" ? (
                  <>
                    <span className="text-foreground">[Falando] </span>
                    Paciente relata dor abdominal há três dias, com piora ao final da tarde…
                    {/* aqui você pode streamar o texto em tempo real */}
                  </>
                ) : (
                  <span className="text-muted-foreground/70">
                    A transcrição em tempo real aparecerá aqui durante a gravação.
                  </span>
                )}
              </div>
            </Card>

            <Card className="p-6 glass-card">
              <h3 className="mb-3 text-lg font-semibold">Marcadores</h3>
              <div id="markers" className="flex flex-wrap gap-2">
                {/* tags são inseridas pelo addMarker() */}
              </div>
              <Button variant="outline" size="sm" className="mt-3 w-full" onClick={addMarker}>
                <BookmarkPlus className="mr-2 h-4 w-4" />
                Adicionar marcador ({durationStr})
              </Button>
            </Card>
          </div>
        </div>
      </div>

      {/* Aviso LGPD */}
      <Card className="glass-card border-primary/20 p-4">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm font-medium">Gravação criptografada e protegida pela LGPD</p>
            <p className="text-xs text-muted-foreground">
              Seus dados são processados de forma segura e confidencial. O áudio é descartado após a geração das notas.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
