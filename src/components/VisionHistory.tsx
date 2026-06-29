import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { VisionEvent } from "@/components/VisionStatus";

type HealthFilter = "all" | "healthy" | "warning" | "critical";

function mapHealth(status: string): "healthy" | "warning" | "critical" {
  if (status === "HEALTHY") return "healthy";
  if (status === "CRITICAL") return "critical";
  return "warning";
}

const healthBadge = {
  healthy: "bg-neon-green/15 text-neon-green",
  warning: "bg-neon-amber/15 text-neon-amber",
  critical: "bg-neon-coral/15 text-neon-coral",
};

interface Props {
  greenhouseId: string;
}

const VisionHistory: React.FC<Props> = ({ greenhouseId }) => {
  const [events, setEvents] = useState<VisionEvent[]>([]);
  const [filter, setFilter] = useState<HealthFilter>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiFetch<VisionEvent[]>(`/greenhouses/${greenhouseId}/vision/events?limit=20`)
      .then((data) => { if (!cancelled) setEvents(data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [greenhouseId]);

  const filtered = filter === "all" ? events : events.filter((e) => mapHealth(e.health_status) === filter);

  return (
    <Card variant="default">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Eye className="w-4 h-4 text-primary" />
          Vision History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-1 mb-3 flex-wrap">
          {(["all", "healthy", "warning", "critical"] as HealthFilter[]).map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? "default" : "ghost"}
              className="text-xs h-7 px-2"
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-8 bg-muted rounded animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">No events</p>
        ) : (
          <div className="space-y-1 max-h-[400px] overflow-y-auto">
            {filtered.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-muted/50 text-xs">
                <div className="flex items-center gap-2">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${healthBadge[mapHealth(ev.health_status)]}`}>
                    {mapHealth(ev.health_status)}
                  </span>
                  <span className="font-medium">{ev.class_name}</span>
                </div>
                <span className="text-muted-foreground">{(ev.confidence * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VisionHistory;
