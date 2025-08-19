import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";

export type NotificationKind = "alerta" | "tarefa" | "mensagem" | "sistema";

export type NotificationItem = {
  id: string;
  tipo: NotificationKind;
  titulo: string;
  descricao?: string;
  quandoISO: string;     // new Date().toISOString()
  lida: boolean;
  meta?: { pacienteId?: string; rota?: string };
};

type State = { itens: NotificationItem[] };
type Action =
  | { type: "mark-read"; id: string }
  | { type: "mark-all" }
  | { type: "remove"; id: string }
  | { type: "push"; item: NotificationItem }
  | { type: "hydrate"; itens: NotificationItem[] };

const STORAGE = "prontai.notifications";

const seed: NotificationItem[] = [
  {
    id: "n1",
    tipo: "alerta",
    titulo: "PA elevada em João Santos",
    descricao: "Aferição 150/95mmHg às 10:42",
    quandoISO: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    lida: false,
    meta: { pacienteId: "p2", rota: "/patients/p2" },
  },
  {
    id: "n2",
    tipo: "tarefa",
    titulo: "Assinar 2 evoluções",
    descricao: "Consultas de ontem",
    quandoISO: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
    lida: false,
  },
  {
    id: "n3",
    tipo: "mensagem",
    titulo: "Maria Silva enviou documento",
    descricao: "Exames laboratoriais (PDF)",
    quandoISO: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    lida: true,
    meta: { pacienteId: "p1", rota: "/patients/p1" },
  },
];

function load(): NotificationItem[] {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (!raw) return seed;
    return JSON.parse(raw) as NotificationItem[];
  } catch {
    return seed;
  }
}
function save(items: NotificationItem[]) {
  localStorage.setItem(STORAGE, JSON.stringify(items));
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return { itens: action.itens };
    case "mark-read":
      return { itens: state.itens.map(i => (i.id === action.id ? { ...i, lida: true } : i)) };
    case "mark-all":
      return { itens: state.itens.map(i => ({ ...i, lida: true })) };
    case "remove":
      return { itens: state.itens.filter(i => i.id !== action.id) };
    case "push":
      return { itens: [action.item, ...state.itens] };
    default:
      return state;
  }
}

const Ctx = createContext<{
  itens: NotificationItem[];
  naoLidas: number;
  markRead: (id: string) => void;
  markAll: () => void;
  remove: (id: string) => void;
  push: (n: NotificationItem) => void;
}>({ itens: [], naoLidas: 0, markRead: () => {}, markAll: () => {}, remove: () => {}, push: () => {} });

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { itens: [] });

  useEffect(() => {
    dispatch({ type: "hydrate", itens: load() });
  }, []);
  useEffect(() => {
    save(state.itens);
  }, [state.itens]);

  const value = useMemo(
    () => ({
      itens: state.itens,
      naoLidas: state.itens.filter(i => !i.lida).length,
      markRead: (id: string) => dispatch({ type: "mark-read", id }),
      markAll: () => dispatch({ type: "mark-all" }),
      remove: (id: string) => dispatch({ type: "remove", id }),
      push: (n: NotificationItem) => dispatch({ type: "push", item: n }),
    }),
    [state.itens]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNotifications() {
  return useContext(Ctx);
}

export function ago(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "agora";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h`;
  const d = Math.floor(h / 24);
  return `${d} d`;
}
