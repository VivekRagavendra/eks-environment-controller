import { Badge } from "./ui/badge"

export function PodSummary({ pods }) {
  if (!pods || pods.total === 0) {
    return (
      <div className="text-sm text-muted-foreground">
        {pods?.error || pods?.warning ? (
          <span className="text-yellow-600 dark:text-yellow-400">Pod access not permitted (RBAC missing)</span>
        ) : (
          "No pods"
        )}
      </div>
    )
  }

  const { total, running, pending, crashloop } = pods

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Total:</span>
        <span className="text-sm font-semibold">{total}</span>
      </div>
      {running > 0 && (
        <Badge variant="outline" className="border-green-500 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 text-xs font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500 mr-1.5" />
          {running} Running
        </Badge>
      )}
      {pending > 0 && (
        <Badge variant="outline" className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400 text-xs font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-yellow-500 mr-1.5" />
          {pending} Pending
        </Badge>
      )}
      {crashloop > 0 && (
        <Badge variant="destructive" className="text-xs font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-white mr-1.5" />
          {crashloop} CrashLoop
        </Badge>
      )}
    </div>
  )
}
