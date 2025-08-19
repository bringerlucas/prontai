// src/features/notifications/NotificationsPanel.tsx
import { useState } from "react";
import { Bell, Trash2, CheckCheck, Settings, AlertTriangle, CheckCircle2, MessageSquareText, Cog } from "lucide-react";
import { useNotifications, ago } from "./NotificationsContext";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export function NotificationBell() {
  const { naoLidas } = useNotifications();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="relative rounded-full p-2 hover:bg-muted transition" aria-label="Notificações">
          <Bell className="h-5 w-5" />
          {naoLidas > 0 && (
            <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-red-500 text-white text-[10px] grid place-items-center">
              {naoLidas > 9 ? "9+" : naoLidas}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[420px] p-0">
        <NotificationsBody onClose={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

// também disponibiliza como default para evitar import errado quebrar a página
export default NotificationBell;

function IconFor({ tipo }: { tipo: "alerta" | "tarefa" | "mensagem" | "sistema" }) {
  const common = "h-4 w-4";
  if (tipo === "alerta") return <AlertTriangle className={`${common} text-amber-600`} />;
  if (tipo === "tarefa") return <CheckCircle2 className={`${common} text-emerald-600`} />;
  if (tipo === "mensagem") return <MessageSquareText className={`${common} text-blue-600`} />;
  return <Cog className={`${common} text-muted-foreground`} />;
}

function NotificationsBody({ onClose }: { onClose: () => void }) {
  const { itens, naoLidas, markRead, markAll, remove } = useNotifications();

  const grouped = {
    todas: itens,
    alertas: itens.filter(i => i.tipo === "alerta"),
    tarefas: itens.filter(i => i.tipo === "tarefa"),
    mensagens: itens.filter(i => i.tipo === "mensagem"),
  };

  return (
    <div className="flex h-full flex-col">
      <SheetHeader className="p-5">
        <SheetTitle className="flex items-center justify-between w-full">
          <span>Notificações</span>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={markAll} className="gap-2">
              <CheckCheck className="h-4 w-4" /> Marcar todas como lidas
            </Button>
            <Button size="sm" variant="ghost" className="gap-2">
              <Settings className="h-4 w-4" /> Preferências
            </Button>
          </div>
        </SheetTitle>
      </SheetHeader>
      <Separator />
      <div className="p-3 pb-0">
        <Tabs defaultValue="todas" className="w-full">
          <TabsList className="grid grid-cols-4">
            <TabsTrigger value="todas">
              Todas {naoLidas > 0 && <Badge className="ml-2">{naoLidas}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="alertas">Alertas</TabsTrigger>
            <TabsTrigger value="tarefas">Tarefas</TabsTrigger>
            <TabsTrigger value="mensagens">Mensagens</TabsTrigger>
          </TabsList>

          {Object.entries(grouped).map(([key, list]) => (
            <TabsContent key={key} value={key} className="mt-3">
              <ScrollArea className="h-[72vh]">
                {list.length === 0 ? (
                  <div className="p-6 text-sm text-muted-foreground">Nada por aqui.</div>
                ) : (
                  <ul className="px-2">
                    {list.map((n) => (
                      <li
                        key={n.id}
                        className={`rounded-xl p-3 mb-2 border hover:bg-muted/50 transition ${
                          !n.lida ? "bg-primary/5 border-primary/30" : ""
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-1">
                            <IconFor tipo={n.tipo} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-medium">{n.titulo}</div>
                              <div className="text-[11px] text-muted-foreground">{ago(n.quandoISO)}</div>
                            </div>
                            {n.descricao && <div className="text-sm text-muted-foreground">{n.descricao}</div>}
                            <div className="mt-2 flex items-center gap-2">
                              {!n.lida && (
                                <Button size="sm" variant="default" className="h-8" onClick={() => markRead(n.id)}>
                                  Marcar como lida
                                </Button>
                              )}
                              {n.meta?.rota && (
                                <a href={n.meta.rota} className="text-primary text-sm hover:underline" onClick={onClose}>
                                  Abrir
                                </a>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                className="ml-auto h-8 text-muted-foreground"
                                onClick={() => remove(n.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </ScrollArea>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
