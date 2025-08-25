import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TireStatusProps {
  position: string;
  pressure: number;
  temperature: number;
  status: "operational" | "low-pressure" | "critical" | "spare";
}

const statusConfig = {
  operational: {
    color: "bg-tire-operational text-tire-operational-foreground",
    label: "OK",
    textColor: "text-tire-operational"
  },
  "low-pressure": {
    color: "bg-tire-low-pressure text-tire-low-pressure-foreground",
    label: "BAJO",
    textColor: "text-tire-low-pressure"
  },
  critical: {
    color: "bg-tire-critical text-tire-critical-foreground",
    label: "CRÍTICO",
    textColor: "text-tire-critical"
  },
  spare: {
    color: "bg-tire-spare text-tire-spare-foreground",
    label: "REPUESTO",
    textColor: "text-tire-spare"
  }
};

export const TireStatus = ({ position, pressure, temperature, status }: TireStatusProps) => {
  const config = statusConfig[status];
  
  return (
    <div className="bg-secondary/50 rounded-lg p-3 border border-border">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-muted-foreground">{position}</span>
        <Badge 
          className={cn("text-xs px-2 py-0", config.color)}
        >
          {config.label}
        </Badge>
      </div>
      
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground">PSI:</span>
          <span className={cn("text-xs font-medium", config.textColor)}>
            {status === "spare" ? "N/A" : pressure}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground">°C:</span>
          <span className={cn("text-xs font-medium", config.textColor)}>
            {status === "spare" ? "N/A" : temperature}
          </span>
        </div>
      </div>
    </div>
  );
};