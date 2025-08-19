import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  User,
  Building2,
  Users,
  PlugZap,
  ShieldCheck,
  Scale,
  SlidersHorizontal,
  CreditCard,
  Database,
  Download,
  Trash2,
  Mail,
  KeySquare,
  CalendarDays,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

/** ---------- Helpers simples ---------- */
function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

function downloadCSV(rows: Record<string, any>[], filename: string) {
  if (!rows?.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(";"),
    ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(";")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.setAttribute("download", filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/** Toggle simples, sem dependências extras */
function SimpleSwitch({
  checked,
  onChange,
  id,
}: {
  checked: boolean;
  onChange: () => void;
  id?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      id={id}
      onClick={onChange}
      className={cn(
        "inline-flex h-7 w-12 items-center rounded-full transition-colors",
        checked ? "bg-primary" : "bg-muted"
      )}
    >
      <span
        className={cn(
          "h-6 w-6 rounded-full bg-white shadow transform transition-transform",
          checked ? "translate-x-6" : "translate-x-1"
        )}
      />
    </button>
  );
}

/** Pill de aba */
function TabPill({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: any;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-full border text-sm transition",
        active ? "bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
      )}
      aria-pressed={active}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

type Member = { id: string; nome: string; email: string; role: "Médico" | "Recepção" | "Administrador" };

/** ---------- Página ---------- */
export default function Ajustes() {
  const [tab, setTab] = useState<
    | "conta"
    | "clinica"
    | "equipe"
    | "integracoes"
    | "seguranca"
    | "lgpd"
    | "preferencias"
    | "faturamento"
    | "dados"
  >("conta");

  /** Estado — Conta */
  const [nome, setNome] = useState("Dr. João Silva");
  const [email] = useState("dr.joao@exemplo.com"); // geralmente bloqueado para edição direta
  const [crm, setCrm] = useState("123456");
  const [uf, setUf] = useState("SP");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [idioma, setIdioma] = useState("pt-BR");

  /** Estado — Clínica */
  const [clinicaNome, setClinicaNome] = useState("Clínica Alpha");
  const [cnpj, setCnpj] = useState("");
  const [endereco, setEndereco] = useState("");
  const [fone, setFone] = useState("");
  const [tz, setTz] = useState("America/Sao_Paulo");

  /** Estado — Equipe (mock local por enquanto) */
  const [members, setMembers] = useState<Member[]>([
    { id: "1", nome: "Dr. João Silva", email: "dr.joao@exemplo.com", role: "Médico" },
    { id: "2", nome: "Maria Souza", email: "recepcao@exemplo.com", role: "Recepção" },
  ]);
  const [inviteEmail, setInviteEmail] = useState("");

  /** Estado — Integrações */
  const [gcalConnected, setGcalConnected] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("");
  const supabaseUrl = import.meta.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const anonKey = import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  // OBS: chaves sensíveis (OpenAI/SERVICE_ROLE) ficam no backend — aqui só mostramos lembrete.

  /** Estado — Segurança */
  const [twoFA, setTwoFA] = useState(false);
  const [sessionMinutes, setSessionMinutes] = useState(60);
  const [allowedIPs, setAllowedIPs] = useState("");

  /** Estado — LGPD */
  const [consentTemplate, setConsentTemplate] = useState(
    "Autorizo o tratamento dos meus dados pessoais e de saúde para fins de atendimento clínico..."
  );
  const [retentionMonths, setRetentionMonths] = useState(36);

  /** Estado — Preferências */
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");
  const [fontScale, setFontScale] = useState(100);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyPush, setNotifyPush] = useState(true);

  /** Estado — Faturamento */
  const plan = "MVP Beta (gratuito)";
  const invoices = useMemo(
    () => [
      { id: "NFE-001", date: "05/07/2025", amount: "R$ 0,00", status: "Pago" },
      { id: "NFE-002", date: "05/08/2025", amount: "R$ 0,00", status: "Pago" },
    ],
    []
  );

  /** Mock de salvar */
  function saveToast(msg: string) {
    // Se você usa "sonner", pode trocar por toast.success(msg)
    console.log("✅ ", msg);
    alert(msg);
  }

  /** ---------- UI ---------- */
  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Cabeçalho */}
      <div className="fade-in">
        <h1 className="text-3xl font-dm-sans font-bold text-card-foreground mb-1">Ajustes</h1>
        <p className="text-muted-foreground">
          Personalize sua conta, clínica, integrações e privacidade. Todas as alterações pedem confirmação.
        </p>
      </div>

      {/* Abas */}
      <div className="flex flex-wrap gap-2">
        <TabPill icon={User} label="Conta" active={tab === "conta"} onClick={() => setTab("conta")} />
        <TabPill icon={Building2} label="Clínica" active={tab === "clinica"} onClick={() => setTab("clinica")} />
        <TabPill icon={Users} label="Equipe" active={tab === "equipe"} onClick={() => setTab("equipe")} />
        <TabPill icon={PlugZap} label="Integrações" active={tab === "integracoes"} onClick={() => setTab("integracoes")} />
        <TabPill icon={ShieldCheck} label="Segurança" active={tab === "seguranca"} onClick={() => setTab("seguranca")} />
        <TabPill icon={Scale} label="LGPD" active={tab === "lgpd"} onClick={() => setTab("lgpd")} />
        <TabPill icon={SlidersHorizontal} label="Preferências" active={tab === "preferencias"} onClick={() => setTab("preferencias")} />
        <TabPill icon={CreditCard} label="Plano & Faturamento" active={tab === "faturamento"} onClick={() => setTab("faturamento")} />
        <TabPill icon={Database} label="Dados & Exportação" active={tab === "dados"} onClick={() => setTab("dados")} />
      </div>

      {/* CONTA */}
      {tab === "conta" && (
        <Card className="p-6 glass-card space-y-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <User className="w-5 h-5" /> Informações da conta
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">Nome</span>
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
                placeholder="Seu nome"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">E-mail (login)</span>
              <input
                value={email}
                disabled
                className="w-full px-4 py-3 rounded-xl border bg-muted cursor-not-allowed"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">CRM</span>
              <input
                value={crm}
                onChange={(e) => setCrm(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
                placeholder="Número do CRM"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">UF</span>
              <select
                value={uf}
                onChange={(e) => setUf(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
              >
                {["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-sm text-muted-foreground">Avatar (URL)</span>
              <input
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
                placeholder="https://..."
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">Idioma</span>
              <select
                value={idioma}
                onChange={(e) => setIdioma(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
              >
                <option value="pt-BR">Português (Brasil)</option>
                <option value="en-US">English (US)</option>
              </select>
            </label>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="px-5 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition"
              onClick={() => saveToast("Dados da conta salvos.")}
            >
              Salvar alterações
            </button>
            <button className="px-5 py-3 rounded-xl border" onClick={() => window.location.reload()}>
              Descartar
            </button>
          </div>
        </Card>
      )}

      {/* CLÍNICA */}
      {tab === "clinica" && (
        <Card className="p-6 glass-card space-y-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Building2 className="w-5 h-5" /> Clínica
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">Nome da clínica</span>
              <input
                value={clinicaNome}
                onChange={(e) => setClinicaNome(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
                placeholder="Minha Clínica"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">CNPJ (opcional)</span>
              <input
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
                placeholder="00.000.000/0000-00"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-sm text-muted-foreground">Endereço</span>
              <input
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
                placeholder="Rua, número, bairro, cidade/UF"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">Telefone</span>
              <input
                value={fone}
                onChange={(e) => setFone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
                placeholder="(00) 00000-0000"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">Fuso horário</span>
              <select
                value={tz}
                onChange={(e) => setTz(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
              >
                <option>America/Sao_Paulo</option>
                <option>America/Belem</option>
                <option>America/Manaus</option>
                <option>America/Cuiaba</option>
                <option>America/Fortaleza</option>
              </select>
            </label>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="px-5 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition"
              onClick={() => saveToast("Dados da clínica salvos.")}
            >
              Salvar alterações
            </button>
          </div>
        </Card>
      )}

      {/* EQUIPE */}
      {tab === "equipe" && (
        <Card className="p-6 glass-card space-y-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5" /> Equipe & Convites
          </h3>

          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-end">
            <label className="flex-1 space-y-1">
              <span className="text-sm text-muted-foreground">E-mail para convite</span>
              <input
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="nome@clinica.com"
                className="w-full px-4 py-3 rounded-xl border bg-background"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">Papel</span>
              <select className="px-4 py-3 rounded-xl border bg-background default:ring-0">
                <option>Médico</option>
                <option>Recepção</option>
                <option>Administrador</option>
              </select>
            </label>
            <button
              className="px-5 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition"
              onClick={() => {
                if (!inviteEmail) return alert("Informe um e-mail.");
                saveToast(`Convite enviado para ${inviteEmail}.`);
                setInviteEmail("");
              }}
            >
              Enviar convite
            </button>
          </div>

          <div className="border rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-muted/40 text-sm text-muted-foreground">
              <span className="col-span-4">Nome</span>
              <span className="col-span-4">E-mail</span>
              <span className="col-span-2">Papel</span>
              <span className="col-span-2 text-right">Ações</span>
            </div>
            <ul className="divide-y">
              {members.map((m) => (
                <li key={m.id} className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                  <span className="col-span-4">{m.nome}</span>
                  <span className="col-span-4">{m.email}</span>
                  <span className="col-span-2">{m.role}</span>
                  <span className="col-span-2 flex justify-end gap-2">
                    <button className="px-3 py-2 text-xs rounded-lg border" onClick={() => alert("Editar (placeholder)")}>
                      Editar
                    </button>
                    <button
                      className="px-3 py-2 text-xs rounded-lg border text-red-600 hover:bg-red-50"
                      onClick={() => setMembers((prev) => prev.filter((x) => x.id !== m.id))}
                    >
                      Remover
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      {/* INTEGRAÇÕES */}
      {tab === "integracoes" && (
        <Card className="p-6 glass-card space-y-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <PlugZap className="w-5 h-5" /> Integrações
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Google Calendar */}
            <div className="rounded-xl border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-5 h-5" />
                  <div>
                    <div className="font-medium">Google Calendar</div>
                    <div className="text-sm text-muted-foreground">Sincronize eventos (placeholder)</div>
                  </div>
                </div>
                <SimpleSwitch checked={gcalConnected} onChange={() => setGcalConnected(!gcalConnected)} />
              </div>
              <button
                className="px-4 py-2 rounded-lg border hover:bg-muted transition"
                onClick={() => alert("Conectar Google (placeholder)")}
              >
                {gcalConnected ? "Gerenciar conexão" : "Conectar"}
              </button>
            </div>

            {/* Webhook */}
            <div className="rounded-xl border p-4 space-y-3">
              <div className="flex items-center gap-2">
                <PlugZap className="w-5 h-5" />
                <div>
                  <div className="font-medium">Webhook de eventos</div>
                  <div className="text-sm text-muted-foreground">URL chamada a cada assinatura/consulta</div>
                </div>
              </div>
              <input
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://exemplo.com/webhook/prontai"
                className="w-full px-4 py-3 rounded-xl border bg-background"
              />
              <div className="flex gap-2">
                <button className="px-4 py-2 rounded-lg border" onClick={() => saveToast("Webhook salvo.")}>
                  Salvar
                </button>
                <button
                  className="px-4 py-2 rounded-lg border hover:bg-muted transition"
                  onClick={() => alert("Teste enviado (placeholder)")}
                >
                  Enviar teste
                </button>
              </div>
            </div>

            {/* Supabase */}
            <div className="rounded-xl border p-4 space-y-3">
              <div className="flex items-center gap-2">
                <KeySquare className="w-5 h-5" />
                <div>
                  <div className="font-medium">Supabase</div>
                  <div className="text-sm text-muted-foreground">
                    Configuração client (somente variáveis públicas)
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2">
                <label className="text-sm text-muted-foreground">NEXT_PUBLIC_SUPABASE_URL</label>
                <input
                  value={supabaseUrl}
                  readOnly
                  className="w-full px-4 py-3 rounded-xl border bg-muted"
                />
                <label className="text-sm text-muted-foreground">NEXT_PUBLIC_SUPABASE_ANON_KEY</label>
                <textarea readOnly className="w-full px-4 py-3 rounded-xl border bg-muted" rows={3} value={anonKey} />
              </div>
              <p className="text-xs text-muted-foreground">
                Chaves sensíveis (Service Role, OpenAI) ficam no backend.
              </p>
            </div>

            {/* OpenAI (lembrete) */}
            <div className="rounded-xl border p-4 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <div>
                  <div className="font-medium">OpenAI</div>
                  <div className="text-sm text-muted-foreground">
                    Configurada no backend (.env) — nada a editar aqui no frontend.
                  </div>
                </div>
              </div>
              <button className="px-4 py-2 rounded-lg border" onClick={() => alert("Ping backend (placeholder)")}>
                Testar conexão
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* SEGURANÇA */}
      {tab === "seguranca" && (
        <Card className="p-6 glass-card space-y-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" /> Segurança
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Autenticação em 2 fatores (2FA)</div>
                  <div className="text-sm text-muted-foreground">Recomendado para proteger sua conta</div>
                </div>
                <SimpleSwitch checked={twoFA} onChange={() => setTwoFA(!twoFA)} />
              </div>
              <button className="px-4 py-2 rounded-lg border" onClick={() => alert("Configurar 2FA (placeholder)")}>
                {twoFA ? "Gerenciar 2FA" : "Ativar 2FA"}
              </button>
            </div>

            <div className="rounded-xl border p-4 space-y-3">
              <div className="font-medium">Tempo de sessão</div>
              <div className="text-sm text-muted-foreground">Automaticamente sair após inatividade</div>
              <input
                type="number"
                className="w-40 px-4 py-3 rounded-xl border bg-background"
                value={sessionMinutes}
                onChange={(e) => setSessionMinutes(Number(e.target.value))}
                min={10}
              />
              <button className="px-4 py-2 rounded-lg border" onClick={() => saveToast("Tempo de sessão atualizado.")}>
                Salvar
              </button>
            </div>

            <div className="rounded-xl border p-4 space-y-3 md:col-span-2">
              <div className="font-medium">IPs permitidos (opcional)</div>
              <div className="text-sm text-muted-foreground">
                Um por linha, exemplo: 177.23.45.10/32
              </div>
              <textarea
                rows={4}
                className="w-full px-4 py-3 rounded-xl border bg-background"
                value={allowedIPs}
                onChange={(e) => setAllowedIPs(e.target.value)}
              />
              <button className="px-4 py-2 rounded-lg border" onClick={() => saveToast("Lista de IPs salva.")}>
                Salvar
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* LGPD */}
      {tab === "lgpd" && (
        <Card className="p-6 glass-card space-y-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Scale className="w-5 h-5" /> LGPD & Privacidade
          </h3>

          <div className="rounded-xl border p-4 space-y-3">
            <div className="font-medium">Texto de consentimento</div>
            <textarea
              rows={5}
              className="w-full px-4 py-3 rounded-xl border bg-background"
              value={consentTemplate}
              onChange={(e) => setConsentTemplate(e.target.value)}
            />
            <button className="px-4 py-2 rounded-lg border" onClick={() => saveToast("Modelo de consentimento salvo.")}>
              Salvar
            </button>
          </div>

          <div className="rounded-xl border p-4 space-y-3">
            <div className="font-medium">Retenção de dados</div>
            <div className="text-sm text-muted-foreground">Período de guarda dos registros (meses)</div>
            <input
              type="number"
              min={6}
              className="w-40 px-4 py-3 rounded-xl border bg-background"
              value={retentionMonths}
              onChange={(e) => setRetentionMonths(Number(e.target.value))}
            />
            <button className="px-4 py-2 rounded-lg border" onClick={() => saveToast("Política de retenção salva.")}>
              Salvar
            </button>
          </div>

          <div className="rounded-xl border p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-5 h-5" />
              <div className="font-medium">Aviso</div>
            </div>
            <p className="text-sm text-muted-foreground">
              A ProntAI é uma ferramenta assistiva. O médico é responsável por revisar e validar as informações antes de assinar.
            </p>
          </div>
        </Card>
      )}

      {/* PREFERÊNCIAS */}
      {tab === "preferencias" && (
        <Card className="p-6 glass-card space-y-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5" /> Preferências
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">Tema</span>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as any)}
                className="w-full px-4 py-3 rounded-xl border bg-background"
              >
                <option value="system">Sistema</option>
                <option value="light">Claro</option>
                <option value="dark">Escuro</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm text-muted-foreground">Tamanho da fonte (%)</span>
              <input
                type="number"
                min={90}
                max={130}
                value={fontScale}
                onChange={(e) => setFontScale(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border bg-background"
              />
            </label>

            <div className="space-y-1">
              <span className="text-sm text-muted-foreground">Notificações</span>
              <div className="flex items-center gap-3">
                <SimpleSwitch checked={notifyEmail} onChange={() => setNotifyEmail(!notifyEmail)} />
                <span>Email</span>
              </div>
              <div className="flex items-center gap-3">
                <SimpleSwitch checked={notifyPush} onChange={() => setNotifyPush(!notifyPush)} />
                <span>Push</span>
              </div>
            </div>
          </div>

          <button className="px-5 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition" onClick={() => saveToast("Preferências salvas.")}>
            Salvar preferências
          </button>
        </Card>
      )}

      {/* PLANO & FATURAMENTO */}
      {tab === "faturamento" && (
        <Card className="p-6 glass-card space-y-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <CreditCard className="w-5 h-5" /> Plano & Faturamento
          </h3>

          <div className="rounded-xl border p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">Plano atual</div>
              <div className="text-lg font-semibold">{plan}</div>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-lg border hover:bg-muted transition">Mudar plano</button>
              <button className="px-4 py-2 rounded-lg border hover:bg-muted transition">Adicionar forma de pagamento</button>
            </div>
          </div>

          <div className="rounded-xl border overflow-hidden">
            <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-muted/40 text-sm text-muted-foreground">
              <span className="col-span-3">Fatura</span>
              <span className="col-span-3">Data</span>
              <span className="col-span-3">Valor</span>
              <span className="col-span-3 text-right">Status</span>
            </div>
            <ul className="divide-y">
              {invoices.map((n) => (
                <li key={n.id} className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                  <span className="col-span-3">{n.id}</span>
                  <span className="col-span-3">{n.date}</span>
                  <span className="col-span-3">{n.amount}</span>
                  <span className="col-span-3 text-right">{n.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      {/* DADOS & EXPORTAÇÃO */}
      {tab === "dados" && (
        <Card className="p-6 glass-card space-y-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Database className="w-5 h-5" /> Dados & Exportação
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border p-4 space-y-3">
              <div className="font-medium">Exportar pacientes (CSV)</div>
              <p className="text-sm text-muted-foreground">
                Baixe um CSV com seus pacientes para backup ou migração.
              </p>
              <button
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-muted transition"
                onClick={() =>
                  downloadCSV(
                    [
                      { nome: "Maria Silva", idade: 28, sexo: "F", telefone: "—" },
                      { nome: "João Santos", idade: 45, sexo: "M", telefone: "—" },
                    ],
                    "pacientes.csv"
                  )
                }
              >
                <Download className="w-4 h-4" /> Exportar CSV
              </button>
            </div>

            <div className="rounded-xl border p-4 space-y-3">
              <div className="font-medium">Exportar atendimentos (CSV)</div>
              <p className="text-sm text-muted-foreground">
                Inclui data, paciente, status e duração média.
              </p>
              <button
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-muted transition"
                onClick={() =>
                  downloadCSV(
                    [
                      { data: "10/08/2025", paciente: "Maria Silva", status: "Assinada", duracao_min: 14 },
                      { data: "12/08/2025", paciente: "João Santos", status: "Pendente", duracao_min: 16 },
                    ],
                    "atendimentos.csv"
                  )
                }
              >
                <Download className="w-4 h-4" /> Exportar CSV
              </button>
            </div>

            <div className="rounded-xl border p-4 space-y-3 md:col-span-2">
              <div className="font-medium text-red-600 flex items-center gap-2">
                <Trash2 className="w-5 h-5" /> Zona de risco
              </div>
              <p className="text-sm text-muted-foreground">
                Apagar sua conta remove dados de usuários e configurações. Consulte a política de retenção antes.
              </p>
              <button
                className="px-4 py-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 transition"
                onClick={() => {
                  if (confirm("Tem certeza? Esta ação não pode ser desfeita.")) {
                    alert("Solicitação enviada (placeholder).");
                  }
                }}
              >
                Solicitar exclusão da conta
              </button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
