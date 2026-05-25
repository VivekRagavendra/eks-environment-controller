import { useState, useEffect } from "react"
import { AppCard } from "../components/AppCard"
import { AppDetailsSheet } from "../components/AppDetailsSheet"
import { CostModal } from "../components/CostModal"
import { Input } from "../components/ui/input"
import { Skeleton } from "../components/ui/skeleton"
import { Card, CardContent, CardHeader } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog"
import { Alert, AlertTitle, AlertDescription } from "../components/ui/alert"
import { ToastProvider, useToast } from "../components/ui/toast"
import { api } from "../lib/api"
import { Search, Activity, AlertTriangle, RefreshCw } from "lucide-react"
import { cn } from "../lib/utils"

function ApplicationsContent({ isRefreshing, onRefresh }) {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionLoading, setActionLoading] = useState({})
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedApp, setSelectedApp] = useState(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [costModalApp, setCostModalApp] = useState(null)
  const [stopConfirmOpen, setStopConfirmOpen] = useState(false)
  const [appToStop, setAppToStop] = useState(null)

  const { addToast } = useToast()

  useEffect(() => {
    fetchApps(true)
    const interval = setInterval(() => fetchApps(false), 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchApps = async (isInitialLoad = false) => {
    try {
      if (isInitialLoad) {
        setLoading(true)
      }
      setError(null)

      const response = await api.getApps()
      const appsData = response.apps || response || []

      const normalizedApps = appsData.map((app) => ({
        ...app,
        name: app.name || app.app_name || app.hostname || "Unknown",
        app_name: app.name || app.app_name || app.hostname || "Unknown",
        hostnames: app.hostnames || (app.hostname ? [app.hostname] : []) || [app.name || "Unknown"],
        namespace: app.namespace || "default",
        status: app.status || (app.http?.code === 200 || app.http_code === 200 ? "UP" : "DOWN"),
        http_code: app.http_code || app.http?.code,
        http_latency_ms: app.http_latency_ms || app.http?.latency_ms,
        postgres: {
          ...(app.postgres || {}),
          state: app.postgres?.state || app.postgres_state || app.postgres?.ec2_state,
          ec2_state: app.postgres?.ec2_state || app.postgres_state,
          instance_id: app.postgres?.instance_id || app.postgres_instance_id,
          host: app.postgres?.host || app.postgres_host,
          port: app.postgres?.port || app.postgres_port,
          shared: app.postgres?.shared || app.postgres?.is_shared || false,
          shared_with: app.postgres?.shared_with || [],
        },
        neo4j: {
          ...(app.neo4j || {}),
          state: app.neo4j?.state || app.neo4j_state || app.neo4j?.ec2_state,
          ec2_state: app.neo4j?.ec2_state || app.neo4j_state,
          instance_id: app.neo4j?.instance_id || app.neo4j_instance_id,
          host: app.neo4j?.host || app.neo4j_host,
          port: app.neo4j?.port || app.neo4j_port,
          shared: app.neo4j?.shared || app.neo4j?.is_shared || false,
          shared_with: app.neo4j?.shared_with || [],
        },
        nodegroups: app.nodegroups || (app.nodegroup ? [app.nodegroup] : []),
        pods: app.pods || { total: 0, running: 0, pending: 0, crashloop: 0, details: [] },
      }))

      setApps(normalizedApps)
    } catch (err) {
      console.error("Error fetching apps:", err)
      if (isInitialLoad) {
        setError(err.message || "Failed to load applications")
      }
      addToast({
        type: "error",
        title: "Error",
        description: err.message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStart = async (appName) => {
    setActionLoading((prev) => ({ ...prev, [appName]: true }))
    try {
      await api.startApp(appName)
      addToast({
        type: "success",
        title: "Success",
        description: `Starting ${appName}...`,
      })
      // Optimistic update
      setApps((prev) =>
        prev.map((app) =>
          app.name === appName ? { ...app, status: "STARTING" } : app
        )
      )
      // Refresh after a delay
      setTimeout(() => fetchApps(false), 2000)
    } catch (err) {
      addToast({
        type: "error",
        title: "Error",
        description: err.message,
      })
    } finally {
      setActionLoading((prev) => ({ ...prev, [appName]: false }))
    }
  }

  const handleStopClick = (appName) => {
    const app = apps.find((a) => a.name === appName)
    const hasShared =
      (app?.postgres?.shared || app?.postgres?.is_shared) ||
      (app?.neo4j?.shared || app?.neo4j?.is_shared) ||
      (app?.nodegroups?.some((ng) => ng.shared || ng.is_shared))

    setAppToStop({ name: appName, hasShared })
    setStopConfirmOpen(true)
  }

  const handleStopConfirm = async () => {
    if (!appToStop) return
    const appName = appToStop.name
    setStopConfirmOpen(false)
    setActionLoading((prev) => ({ ...prev, [appName]: true }))

    try {
      await api.stopApp(appName)
      addToast({
        type: "success",
        title: "Success",
        description: `Stopping ${appName}...`,
      })
      // Optimistic update
      setApps((prev) =>
        prev.map((app) =>
          app.name === appName ? { ...app, status: "STOPPING", http: { code: 0 } } : app
        )
      )
      // Refresh after a delay
      setTimeout(() => fetchApps(false), 2000)
    } catch (err) {
      addToast({
        type: "error",
        title: "Error",
        description: err.message,
      })
    } finally {
      setActionLoading((prev) => ({ ...prev, [appName]: false }))
      setAppToStop(null)
    }
  }

  const filteredApps = apps.filter((app) => {
    const searchLower = searchTerm.toLowerCase()
    const appName = (app.name || "").toLowerCase()
    const namespace = (app.namespace || "").toLowerCase()
    const hostnames = (app.hostnames || []).join(" ").toLowerCase()

    return (
      appName.includes(searchLower) ||
      namespace.includes(searchLower) ||
      hostnames.includes(searchLower)
    )
  })

  // Handle refresh from parent Layout
  useEffect(() => {
    if (onRefresh && typeof onRefresh === 'function') {
      // Fetch apps when refresh is triggered from parent
      fetchApps(true)
    }
  }, [isRefreshing])

  return (
    <div className="space-y-6">
      {/* Search Bar with Stats */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[280px] max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
          <Input
            placeholder="Search by app name, namespace, or hostname..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-10 h-11 text-base"
          />
          {searchTerm && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 hover:bg-muted"
              onClick={() => setSearchTerm("")}
            >
              ×
            </Button>
          )}
        </div>
        {!loading && apps.length > 0 && (
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">{filteredApps.length}</span>
              <span>of {apps.length} applications</span>
            </div>
            {searchTerm && filteredApps.length !== apps.length && (
              <Badge variant="secondary" className="text-xs">
                {apps.length - filteredApps.length} filtered
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Connection Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Loading Skeleton */}
      {loading && apps.length === 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Activity className="h-4 w-4 animate-spin" />
            <span>Loading applications...</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse border-l-4 border-l-muted">
                <CardHeader className="pb-3">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <div className="flex gap-2 mb-2">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-5 w-20" />
                  </div>
                  <Skeleton className="h-7 w-24" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-20 w-full rounded-md" />
                  <div className="flex gap-2 flex-wrap">
                    <Skeleton className="h-7 w-24" />
                    <Skeleton className="h-7 w-24" />
                    <Skeleton className="h-7 w-28" />
                  </div>
                  <Skeleton className="h-12 w-full" />
                  <div className="grid grid-cols-2 gap-2 pt-4 border-t">
                    <Skeleton className="h-9 w-full" />
                    <Skeleton className="h-9 w-full" />
                    <Skeleton className="h-9 w-full" />
                    <Skeleton className="h-9 w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Apps Grid */}
      {!loading && filteredApps.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredApps.map((app, index) => (
            <div
              key={app.name || `app-${index}`}
              className="animate-in fade-in slide-in-from-bottom-4 duration-300"
              style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
            >
              <AppCard
                app={app}
                onStart={handleStart}
                onStop={handleStopClick}
                onDetails={(app) => {
                  setSelectedApp(app)
                  setDetailsOpen(true)
                }}
                onViewCost={setCostModalApp}
                loading={actionLoading[app.name]}
              />
            </div>
          ))}
        </div>
      )}

      {/* Empty State - No Apps */}
      {!loading && filteredApps.length === 0 && apps.length === 0 && (
        <Card className="text-center py-16 animate-in fade-in slide-in-from-bottom-4 border-dashed">
          <CardContent className="pt-6 space-y-4">
            <div className="mx-auto w-20 h-20 rounded-full bg-muted flex items-center justify-center">
              <Activity className="h-10 w-10 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold">No applications found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Run the discovery Lambda to populate the registry. Applications will appear here once discovered.
              </p>
            </div>
            <div className="pt-4">
              <Button onClick={() => fetchApps(true)} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Refresh Now
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State - No Search Results */}
      {!loading && filteredApps.length === 0 && apps.length > 0 && (
        <Card className="text-center py-16 animate-in fade-in slide-in-from-bottom-4 border-dashed">
          <CardContent className="pt-6 space-y-4">
            <div className="mx-auto w-20 h-20 rounded-full bg-muted flex items-center justify-center">
              <Search className="h-10 w-10 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold">No applications match your search</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Try adjusting your search terms. Showing {apps.length} total application{apps.length !== 1 ? "s" : ""} available.
              </p>
            </div>
            <div className="pt-4">
              <Button variant="outline" onClick={() => setSearchTerm("")} className="gap-2">
                Clear Search
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* App Details Sheet */}
      {selectedApp && (
        <AppDetailsSheet
          app={selectedApp}
          isOpen={detailsOpen}
          onClose={() => {
            setDetailsOpen(false)
            setSelectedApp(null)
          }}
        />
      )}

      {/* Cost Modal */}
      {costModalApp && (
        <CostModal
          app={costModalApp}
          isOpen={!!costModalApp}
          onClose={() => setCostModalApp(null)}
        />
      )}

      {/* Stop Confirmation Dialog */}
      <Dialog open={stopConfirmOpen} onOpenChange={setStopConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Stop Action</DialogTitle>
            <DialogDescription>
              Are you sure you want to stop {appToStop?.name}?
            </DialogDescription>
          </DialogHeader>
          {appToStop?.hasShared && (
            <Alert variant="destructive" className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Shared Resource Detected</AlertTitle>
              <AlertDescription>
                This application uses shared databases or NodeGroups. Stop will be skipped unless
                all dependent applications are DOWN.
              </AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setStopConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleStopConfirm}>
              Stop Application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function Applications({ isRefreshing, onRefresh }) {
  return (
    <ToastProvider>
      <ApplicationsContent isRefreshing={isRefreshing} onRefresh={onRefresh} />
    </ToastProvider>
  )
}
