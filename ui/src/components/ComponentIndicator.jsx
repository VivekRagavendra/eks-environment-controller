import { Badge } from "./ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip"
import { Database, Server } from "lucide-react"
import { cn } from "../lib/utils"

export function ComponentIndicator({ label, state, shared, sharedWith = [], instanceId }) {
  // Normalize state - handle null, undefined, empty string
  const normalizedState = state || "unknown"
  
  const getStateColor = () => {
    const s = normalizedState.toLowerCase()
    if (s === "running" || s === "active" || s === "ready") {
      return "bg-green-500"
    }
    if (s === "stopped" || s === "degraded" || s === "deleting" || s === "not_found") {
      return "bg-red-500"
    }
    if (s === "starting" || s === "updating" || s === "creating" || s === "scaling") {
      return "bg-yellow-500"
    }
    return "bg-gray-400"
  }

  const getStateText = () => {
    const s = normalizedState.toLowerCase()
    if (s === "running" || s === "active" || s === "ready") return "Running"
    if (s === "stopped" || s === "degraded" || s === "deleting" || s === "not_found") return "Stopped"
    if (s === "starting" || s === "updating" || s === "creating" || s === "scaling") return "Starting"
    return normalizedState.charAt(0).toUpperCase() + normalizedState.slice(1) || "Unknown"
  }

  const getIcon = () => {
    if (label.toLowerCase().includes("postgres") || label.toLowerCase().includes("neo4j")) {
      return <Database className="h-3 w-3" />
    }
    return <Server className="h-3 w-3" />
  }

  const isShared = shared || (sharedWith && sharedWith.length > 0)

  const tooltipContent = () => {
    let content = `${label}: ${getStateText()}`
    if (instanceId) {
      content += `\nInstance: ${instanceId}`
    }
    if (isShared) {
      content += `\n🔗 Shared with ${sharedWith.length} app(s)`
      if (sharedWith.length <= 3) {
        content += `\n${sharedWith.join(", ")}`
      }
    }
    return content
  }

  const getStateBadgeVariant = () => {
    const s = normalizedState.toLowerCase()
    if (s === "running" || s === "active" || s === "ready") {
      return "success"
    }
    if (s === "stopped" || s === "degraded" || s === "deleting" || s === "not_found") {
      return "destructive"
    }
    return "warning"
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1.5 cursor-help group">
            <Badge
              variant={getStateBadgeVariant()}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-all hover:scale-105 border-2",
                (normalizedState.toLowerCase() === "running" || normalizedState.toLowerCase() === "active" || normalizedState.toLowerCase() === "ready")
                  ? "border-green-500 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                  : (normalizedState.toLowerCase() === "stopped" || normalizedState.toLowerCase() === "degraded" || normalizedState.toLowerCase() === "deleting" || normalizedState.toLowerCase() === "not_found")
                  ? "border-red-500 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400"
                  : "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400"
              )}
            >
              <span className={cn("h-2 w-2 rounded-full", getStateColor())} />
              {getIcon()}
              <span className="font-semibold">{label}</span>
              {isShared && (
                <span className="ml-0.5 text-xs" title={`Shared with: ${sharedWith.join(", ")}`}>
                  🔗
                </span>
              )}
            </Badge>
          </div>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <p className="text-xs whitespace-pre-line font-medium">{tooltipContent()}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
