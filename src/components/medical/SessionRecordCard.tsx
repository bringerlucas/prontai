import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Clock, User, Calendar } from "lucide-react";

interface SessionRecordCardProps {
  title: string;
  doctorName: string;
  duration: string;
  date: string;
  patientName: string;
  onPlay: () => void;
}

export function SessionRecordCard({
  title,
  doctorName,
  duration,
  date,
  patientName,
  onPlay,
}: SessionRecordCardProps) {
  return (
    <Card className="p-4 glass-card hover:shadow-elevated transition-all duration-200 group">
      <div className="flex items-center gap-4">
        <Button
          size="icon"
          className="rounded-full bg-gradient-primary text-white shadow-card hover:shadow-elevated transition-all duration-200 group-hover:scale-105"
          onClick={onPlay}
        >
          <Play className="w-5 h-5 ml-0.5" />
        </Button>

        <div className="flex-1 min-w-0">
          <h4 className="font-dm-sans font-semibold text-card-foreground truncate mb-1">
            {title}
          </h4>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span>{patientName}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{duration}</span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <p className="text-sm font-medium text-card-foreground">{doctorName}</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
            <Calendar className="w-3 h-3" />
            <span>{date}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}