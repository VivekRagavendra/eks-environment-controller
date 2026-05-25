import { Badge } from "./ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip"
import { cn } from "../lib/utils"

export function StatusBadge({ status, latency, httpCode }) {
  const getVariant = () => {
    switch (status) {
      case 'UP':
        return 'success'
      case 'DOWN':
        return 'destructive'
      case 'WAITING':
      case 'DEGRADED':
        return 'warning'
      default:
        return 'outline'
    }
  }

  const getIcon = () => {
    switch (status) {
      case 'UP':
        return '🟢'
      case 'DOWN':
        return '🔴'
      case 'WAITING':
      case 'DEGRADED':
        return '🟡'
      default:
        return '⚪'
    }
  }

  const getTooltipContent = () => {
    if (status === 'UP' && latency) {
      return `Application is healthy\nHTTP ${httpCode || 200}\nResponse time: ${latency}ms`
    }
    if (status === 'DOWN') {
      return `Application is down\nHTTP ${httpCode || 'N/A'}\nCheck logs or restart the application`
    }
    return `${status} - Click to see details`
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={getVariant()} className="font-semibold cursor-help transition-all hover:scale-105">
            {getIcon()} {status}
            {status === 'UP' && latency && (
              <span className="ml-1 text-xs opacity-90">({latency}ms)</span>
            )}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs whitespace-pre-line">{getTooltipContent()}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export function ComponentStatusIndicator({ label, state, shared, sharedWith = [] }) {
  const getColor = () => {
    if (state === 'running' || state === 'ready' || state === 'ACTIVE') return 'bg-green-500'
    if (state === 'stopped' || state === 'DEGRADED' || state === 'DELETING') return 'bg-red-500'
    if (state === 'starting' || state === 'scaling' || state === 'UPDATING' || state === 'CREATING') return 'bg-yellow-500'
    return 'bg-gray-400'
  }

  const getTooltipContent = () => {
    const stateText = state === 'running' || state === 'ready' || state === 'ACTIVE' 
      ? 'Running' 
      : state === 'stopped' || state === 'DEGRADED' || state === 'DELETING'
      ? 'Stopped'
      : state === 'starting' || state === 'scaling' || state === 'UPDATING' || state === 'CREATING'
      ? 'Starting/Scaling'
      : 'Unknown'
    
    let content = `${label}: ${stateText}`
    if (shared && sharedWith.length > 0) {
      content += `\n🔗 Shared with ${sharedWith.length} app(s)`
      if (sharedWith.length <= 3) {
        content += `\n${sharedWith.join(', ')}`
      }
    }
    return content
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2 cursor-help group">
            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{label}:</span>
            <div className="relative flex items-center gap-1">
              <div
                className={cn("h-3 w-3 rounded-full transition-all group-hover:scale-125 ring-2 ring-transparent group-hover:ring-current", getColor())}
              />
              {shared && (
                <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors" title={`Shared with: ${sharedWith.join(', ')}`}>
                  🔗
                </span>
              )}
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs whitespace-pre-line">{getTooltipContent()}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
