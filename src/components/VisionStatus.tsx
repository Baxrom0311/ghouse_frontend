import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye } from "lucide-react";
import { apiFetch } from "@/lib/api";

export interface VisionEvent {
  id: number;
  greenhouse_id: number;
  device_id: string;
  class_name: string;
  confidence: number;
  health_status: string;
  risk_score: number;
  latency_ms: number;
  image_url: string | null;
  sensor_snapshot: Record<string, unknown>;
  created_at: string;
}

type HealthLevel = "healthy" | "warning" | "critical";

function mapHealth(status: string): HealthLevel {
  if (status === "HEALTHY") return "healthy";
  if (status === "CRITICAL") return "critical";
  return "warning";
}

const healthColor: Record<HealthLevel, string> = {
  healthy: "text-neon-green",
  warning: "text-neon-amber",
  critical: "text-neon-coral",
};

const riskBg = (score: number) =>
  score < 30 ? "bg-neon-green/20 border-neon-green/40" :
  score < 70 ? "bg-neon-amber/20 border-neon-amber/40" :
  "bg-neon-coral/20 border-neon-coral/40";

const riskText = (score: number) =>
  score < 30 ? "text-neon-green" : score < 70 ? "text-neon-amber" : "text-neon-coral";

interface Props {
  greenhouseId: string;
}

const VisionStatus: React.FC<Props> = ({ greenhouseId }) => {
  const [event, setEvent] = useState<VisionEvent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiFetch<VisionEvent[]>(`/greenhouses/${greenhouseId}/vision/events?limit=1`)
      .then((data) => { if (!cancelled && data.length) setEvent(data[0]); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [greenhouseId]);

  if (loading) return <Card variant="default" className="animate-pulse h-48" />;
  if (!event) return null;

  return (
    <Card variant="default" className="relative overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Eye className="w-4 h-4 text-primary" />
          Vision AI
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Class</span>
          <span className="text-sm font-medium">{event.class_name}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Confidence</span>
          <span className="text-sm font-medium">{(event.confidence * 100).toFixed(1)}%</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Health</span>
          <span className={`text-sm font-semibold ${healthColor[mapHealth(event.health_status)]}`}>
            {mapHealth(event.health_status)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Risk</span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded border ${riskBg(event.risk_score)} ${riskText(event.risk_score)}`}>
            {event.risk_score}%
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Latency</span>
          <span className="text-sm">{event.latency_ms}ms</span>
        </div>
        {event.image_url && (
          <img src={event.image_url} alt="Last scan" className="w-full h-20 object-cover rounded-md border border-border/50" />
        )}
        <p className="text-[10px] text-muted-foreground text-right">
          {new Date(event.created_at).toLocaleString()}
        </p>
      </CardContent>
    </Card>
  );
};

export default VisionStatus;
