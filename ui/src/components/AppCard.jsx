import { Card, CardContent, CardHeader } from "./ui/card"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { ComponentIndicator } from "./ComponentIndicator"
import { PodSummary } from "./PodSummary"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip"
import { Play, Square, Info, DollarSign, AlertTriangle, ExternalLink } from "lucide-react"
import { cn } from "../lib/utils"

export function AppCard({ app, onStart, onStop, onDetails, onViewCost, loading = false }) {
  const appName = app.name || app.app_name || app.hostname || "Unknown"
  const namespace = app.namespace || "default"
  const hostnames = app.hostnames || (app.hostname ? [app.hostname] : []) || [appName]
  const primaryHostname = hostnames[0] || appName

  // Determine HTTP status - ONLY 200 is UP
  const httpCode = app.http?.code || app.http_code
  const isUp = httpCode === 200
  const statusText = isUp ? "UP" : "DOWN"
  const latency = app.http?.latency_ms || app.http_latency_ms

  // Component states
  const postgres = app.postgres || {}
  const neo4j = app.neo4j || {}
  const nodegroups = app.nodegroups || (app.nodegroup ? [app.nodegroup] : [])
  const pods = app.pods || { total: 0, running: 0, pending: 0, crashloop: 0, details: [] }

  const postgresState = postgres.state || postgres.ec2_state || app.postgres_state
  const neo4jState = neo4j.state || neo4j.ec2_state || app.neo4j_state

  // Check if components exist (have host or instance_id or state is defined)
  const hasPostgres = postgres.host || postgres.instance_id || postgresState !== undefined || app.postgres_host || app.postgres_instance_id
  const hasNeo4j = neo4j.host || neo4j.instance_id || neo4jState !== undefined || app.neo4j_host || app.neo4j_instance_id

  // Check for shared resources
  const isPostgresShared = postgres.shared || postgres.is_shared
  const isNeo4jShared = neo4j.shared || neo4j.is_shared
  const isNodegroupShared = nodegroups.some((ng) => ng.shared || ng.is_shared)
  const hasSharedResource = isPostgresShared || isNeo4jShared || isNodegroupShared

  // Get all shared resources info
  const sharedInfo = []
  if (isPostgresShared) {
    sharedInfo.push(`Postgres: ${(postgres.shared_with || []).join(", ")}`)
  }
  if (isNeo4jShared) {
    sharedInfo.push(`Neo4j: ${(neo4j.shared_with || []).join(", ")}`)
  }
  if (isNodegroupShared) {
    nodegroups.forEach((ng) => {
      if (ng.shared || ng.is_shared) {
        sharedInfo.push(`NodeGroup ${ng.name}: ${(ng.shared_with || []).join(", ")}`)
      }
    })
  }

  return (
    <Card className={cn(
      "transition-all duration-200 hover:shadow-xl border-l-4",
      isUp ? "border-l-green-500 hover:border-l-green-600" : "border-l-red-500 hover:border-l-red-600",
      "hover:scale-[1.02]"
    )}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0 space-y-2">
            {/* App Name with Namespace */}
            <div className="flex items-start gap-2 flex-wrap">
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-bold truncate mb-1" title={appName}>
                  {appName}
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="text-xs font-medium">
                    {namespace}
                  </Badge>
                  {hasSharedResource && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge variant="warning" className="text-xs cursor-help">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Shared
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs whitespace-pre-line max-w-xs">
                            This app uses shared resources:
                            {"\n"}
                            {sharedInfo.join("\n")}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </div>
              </div>
            </div>

            {/* Status Badge - More Prominent */}
            <div className="flex items-center gap-2">
              <Badge
                variant={isUp ? "success" : "destructive"}
                className={cn(
                  "text-sm font-semibold px-3 py-1",
                  isUp ? "bg-green-500 hover:bg-green-600" : "bg-red-500 hover:bg-red-600"
                )}
              >
                <span className="mr-2">{isUp ? "🟢" : "🔴"}</span>
                {statusText}
                {isUp && latency && (
                  <span className="ml-2 text-xs opacity-90 font-normal">({latency}ms)</span>
                )}
                {httpCode && !isUp && (
                  <span className="ml-2 text-xs opacity-90 font-normal">(HTTP {httpCode})</span>
                )}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Hostnames */}
        <div className="bg-muted/50 rounded-md p-2.5">
          <div className="flex items-start gap-2">
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground mb-1">Hostname{hostnames.length > 1 ? "s" : ""}</p>
              <div className="text-sm font-mono text-foreground break-words">
                {hostnames.length > 1 ? (
                  <ul className="list-disc list-inside space-y-0.5">
                    {hostnames.map((hostname, idx) => (
                      <li key={idx}>{hostname}</li>
                    ))}
                  </ul>
                ) : (
                  primaryHostname
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Component Indicators */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Components</p>
          <div className="flex flex-wrap items-center gap-2">
            {hasPostgres && (
              <ComponentIndicator
                label="Postgres"
                state={postgresState || "unknown"}
                shared={isPostgresShared}
                sharedWith={postgres.shared_with || []}
                instanceId={postgres.instance_id || app.postgres_instance_id}
              />
            )}
            {hasNeo4j && (
              <ComponentIndicator
                label="Neo4j"
                state={neo4jState || "unknown"}
                shared={isNeo4jShared}
                sharedWith={neo4j.shared_with || []}
                instanceId={neo4j.instance_id || app.neo4j_instance_id}
              />
            )}
            {nodegroups.map((ng, idx) => (
              <ComponentIndicator
                key={ng.name || idx}
                label={`NodeGroup ${ng.name}`}
                state={ng.status}
                shared={ng.shared || ng.is_shared}
                sharedWith={ng.shared_with || []}
              />
            ))}
            {!hasPostgres && !hasNeo4j && nodegroups.length === 0 && (
              <span className="text-xs text-muted-foreground">No components configured</span>
            )}
          </div>
        </div>

        {/* Pod Summary */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pods</p>
          <PodSummary pods={pods} />
        </div>

        <div className="border-t pt-4 mt-4">
          {/* Actions */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={isUp ? "secondary" : "default"}
              size="sm"
              onClick={() => onStart(appName)}
              disabled={isUp || loading}
              className="w-full"
            >
              <Play className={cn("h-4 w-4 mr-2", loading && "animate-pulse")} />
              {loading ? "Starting..." : "Start"}
            </Button>
            <Button
              variant={!isUp ? "secondary" : "destructive"}
              size="sm"
              onClick={() => onStop(appName)}
              disabled={!isUp || loading}
              className="w-full"
            >
              <Square className={cn("h-4 w-4 mr-2", loading && "animate-pulse")} />
              {loading ? "Stopping..." : "Stop"}
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDetails(app)}
              className="w-full"
            >
              <Info className="h-4 w-4 mr-2" />
              Details
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewCost(app)}
              className="w-full"
            >
              <DollarSign className="h-4 w-4 mr-2" />
              Cost
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
