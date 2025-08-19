import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Clock, User } from "lucide-react";

interface UpcomingListItemProps {
  patientName: string;
  patientAvatar?: string;
  specialty: string;
  time: string;
  date: string;
  status: "agendado" | "em_andamento" | "finalizado" | "pendente";
}

export function UpcomingListItem({
  patientName,
  patientAvatar,
  specialty,
  time,
  date,
  status,
}: UpcomingListItemProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "agendado":
        return "bg-primary/20 text-primary";
      case "em_andamento":
        return "bg-warning/20 text-warning";
      case "finalizado":
        return "bg-success/20 text-success";
      case "pendente":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "agendado":
        return "Agendado";
      case "em_andamento":
        return "Em andamento";
      case "finalizado":
        return "Finalizado";
      case "pendente":
        return "Pendente";
      default:
        return "Agendado";
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card className="p-4 glass-card hover:shadow-elevated transition-all duration-200 cursor-pointer group">
      <div className="flex items-center gap-4">
        <Avatar className="h-12 w-12">
          <AvatarImage src={patientAvatar} alt={patientName} />
          <AvatarFallback className="bg-gradient-primary text-white font-medium">
            {getInitials(patientName)}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-dm-sans font-semibold text-card-foreground truncate">
              {patientName}
            </h4>
            <Badge className={`text-xs ${getStatusColor(status)}`}>
              {getStatusText(status)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            <User className="w-3 h-3" />
            {specialty}
          </p>
        </div>

        <div className="text-right">
          <div className="flex items-center gap-1 text-sm font-medium text-card-foreground">
            <Clock className="w-4 h-4" />
            {time}
          </div>
          <p className="text-xs text-muted-foreground mt-1">{date}</p>
        </div>
      </div>
    </Card>
  );
}