import { useState, useEffect } from "react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Separator } from "./ui/separator"
import { Skeleton } from "./ui/skeleton"
import { ComponentIndicator } from "./ComponentIndicator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table"
import { api } from "../lib/api"
import { Database, Server, Activity, DollarSign, FileText } from "lucide-react"

export function AppDetailsSheet({ app, isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("overview")
  const [costData, setCostData] = useState(null)
  const [scheduleData, setScheduleData] = useState(null)
  const [loadingCost, setLoadingCost] = useState(false)
  const [loadingSchedule, setLoadingSchedule] = useState(false)

  const appName = app?.name || app?.app_name || app?.hostname || "Unknown"

  useEffect(() => {
    if (isOpen && app) {
      if (activeTab === "cost" && !costData && !loadingCost) {
        loadCost()
      }
      if (activeTab === "logs" && !scheduleData && !loadingSchedule) {
        loadSchedule()
      }
    }
  }, [isOpen, activeTab, app])

  const loadCost = async () => {
    if (!appName) return
    setLoadingCost(true)
    try {
      const data = await api.getCost(appName)
      setCostData(data)
    } catch (err) {
      console.error("Failed to load cost:", err)
    } finally {
      setLoadingCost(false)
    }
  }

  const loadSchedule = async () => {
    if (!appName) return
    setLoadingSchedule(true)
    try {
      const data = await api.getSchedule(appName)
      setScheduleData(data)
    } catch (err) {
      console.error("Failed to load schedule:", err)
    } finally {
      setLoadingSchedule(false)
    }
  }

  if (!app) return null

  const httpCode = app.http?.code || app.http_code
  const isUp = httpCode === 200
  const postgres = app.postgres || {}
  const neo4j = app.neo4j || {}
  const nodegroups = app.nodegroups || (app.nodegroup ? [app.nodegroup] : [])
  const pods = app.pods || { total: 0, running: 0, pending: 0, crashloop: 0, details: [] }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{appName}</SheetTitle>
          <SheetDescription>
            Detailed information and controls for this application
          </SheetDescription>
        </SheetHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="components">Components</TabsTrigger>
            <TabsTrigger value="pods">Pods</TabsTrigger>
            <TabsTrigger value="cost">Cost</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-4">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold mb-2">Application Info</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Name:</span>
                    <span className="font-mono">{appName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Namespace:</span>
                    <Badge variant="secondary">{app.namespace}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <Badge variant={isUp ? "success" : "destructive"}>
                      {isUp ? "🟢 UP" : "🔴 DOWN"}
                    </Badge>
                  </div>
                  {httpCode && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">HTTP Code:</span>
                      <span className="font-mono">{httpCode}</span>
                    </div>
                  )}
                  {app.http?.latency_ms && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Latency:</span>
                      <span>{app.http.latency_ms}ms</span>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-semibold mb-2">Hostnames</h4>
                <div className="space-y-1">
                  {(app.hostnames || []).map((hostname, idx) => (
                    <div key={idx} className="text-sm font-mono text-muted-foreground">
                      {hostname}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="components" className="space-y-4 mt-4">
            <div className="space-y-4">
              {postgres.state !== undefined && (
                <div>
                  <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    PostgreSQL
                  </h4>
                  <div className="space-y-2 text-sm pl-6">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">State:</span>
                      <ComponentIndicator
                        label="Postgres"
                        state={postgres.state || postgres.ec2_state}
                        shared={postgres.shared || postgres.is_shared}
                        sharedWith={postgres.shared_with || []}
                        instanceId={postgres.instance_id}
                      />
                    </div>
                    {postgres.instance_id && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Instance ID:</span>
                        <span className="font-mono text-xs">{postgres.instance_id}</span>
                      </div>
                    )}
                    {postgres.host && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Host:</span>
                        <span className="font-mono text-xs">{postgres.host}:{postgres.port || 5432}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {neo4j.state !== undefined && (
                <div>
                  <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Neo4j
                  </h4>
                  <div className="space-y-2 text-sm pl-6">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">State:</span>
                      <ComponentIndicator
                        label="Neo4j"
                        state={neo4j.state || neo4j.ec2_state}
                        shared={neo4j.shared || neo4j.is_shared}
                        sharedWith={neo4j.shared_with || []}
                        instanceId={neo4j.instance_id}
                      />
                    </div>
                    {neo4j.instance_id && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Instance ID:</span>
                        <span className="font-mono text-xs">{neo4j.instance_id}</span>
                      </div>
                    )}
                    {neo4j.host && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Host:</span>
                        <span className="font-mono text-xs">{neo4j.host}:{neo4j.port || 7687}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {nodegroups.map((ng, idx) => (
                <div key={ng.name || idx}>
                  <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <Server className="h-4 w-4" />
                    NodeGroup: {ng.name}
                  </h4>
                  <div className="space-y-2 text-sm pl-6">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <ComponentIndicator
                        label={`NodeGroup ${ng.name}`}
                        state={ng.status}
                        shared={ng.shared || ng.is_shared}
                        sharedWith={ng.shared_with || []}
                      />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Desired:</span>
                      <span>{ng.desired || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Current:</span>
                      <span>{ng.current || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Min:</span>
                      <span>{ng.min || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Max:</span>
                      <span>{ng.max || 0}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="pods" className="space-y-4 mt-4">
            {pods.details && pods.details.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">Pod Summary</span>
                  <span className="text-muted-foreground">
                    Total: {pods.total} | Running: {pods.running} | Pending: {pods.pending}
                    {pods.crashloop > 0 && <span className="text-red-500 ml-1">| CrashLoop: {pods.crashloop}</span>}
                  </span>
                </div>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Phase</TableHead>
                        <TableHead>Restarts</TableHead>
                        <TableHead>Owner</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pods.details.map((pod, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-mono text-xs">{pod.name}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                pod.phase === "Running"
                                  ? "success"
                                  : pod.phase === "Pending"
                                  ? "warning"
                                  : "destructive"
                              }
                            >
                              {pod.phase}
                            </Badge>
                          </TableCell>
                          <TableCell>{pod.restarts || pod.restart_count || 0}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {pod.owner || "N/A"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                {pods.error || pods.warning ? (
                  <div>
                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Pod access not permitted</p>
                    <p className="text-xs mt-2">RBAC permissions missing</p>
                  </div>
                ) : (
                  <div>
                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No pods found</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="cost" className="space-y-4 mt-4">
            {loadingCost ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : costData ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold">${costData.daily_cost?.toFixed(2) || "0.00"}</div>
                    <div className="text-xs text-muted-foreground">Daily</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold">${costData.mtd_cost?.toFixed(2) || "0.00"}</div>
                    <div className="text-xs text-muted-foreground">MTD</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold">${costData.projected_monthly?.toFixed(2) || "0.00"}</div>
                    <div className="text-xs text-muted-foreground">Projected</div>
                  </div>
                </div>
                {costData.breakdown && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold">Breakdown</h4>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Component</TableHead>
                          <TableHead className="text-right">Cost</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Object.entries(costData.breakdown || {}).map(([key, value]) => (
                          <TableRow key={key}>
                            <TableCell className="capitalize">{key.replace(/_/g, " ")}</TableCell>
                            <TableCell className="text-right">${value?.toFixed(2) || "0.00"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No cost data available</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="logs" className="space-y-4 mt-4">
            {loadingSchedule ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : scheduleData ? (
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold mb-2">Schedule</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Enabled:</span>
                      <Badge variant={scheduleData.enabled ? "success" : "secondary"}>
                        {scheduleData.enabled ? "Yes" : "No"}
                      </Badge>
                    </div>
                    {scheduleData.weekdays && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Weekdays:</span>
                        <span>{scheduleData.weekdays.join(", ")}</span>
                      </div>
                    )}
                    {scheduleData.start_time && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Start Time:</span>
                        <span>{scheduleData.start_time}</span>
                      </div>
                    )}
                    {scheduleData.stop_time && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Stop Time:</span>
                        <span>{scheduleData.stop_time}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No schedule data available</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}
