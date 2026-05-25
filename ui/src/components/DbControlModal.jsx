import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Separator } from "./ui/separator"
import { AlertTriangle } from "lucide-react"
import { Database, Play, Square } from "lucide-react"
import { api } from "../lib/api"
import { useToast } from "./ui/toast"

export function DbControlModal({ app, dbType, isOpen, onClose }) {
  const [loading, setLoading] = useState({})
  const { addToast } = useToast()

  const postgres = app?.postgres || {}
  const neo4j = app?.neo4j || {}
  
  const postgresInstanceId = postgres.instance_id || app?.postgres_instance_id
  const neo4jInstanceId = neo4j.instance_id || app?.neo4j_instance_id
  
  const postgresState = postgres.state || app?.postgres_state || 'unknown'
  const neo4jState = neo4j.state || app?.neo4j_state || 'unknown'

  const postgresIsRunning = postgresState === 'running' || postgresState === 'ACTIVE'
  const neo4jIsRunning = neo4jState === 'running' || neo4jState === 'ACTIVE'

  const handleDbAction = async (dbType, action) => {
    const key = `${dbType}-${action}`
    setLoading(prev => ({ ...prev, [key]: true }))
    try {
      const appName = app?.name || app?.app_name
      await api[`${action}Db`](appName, dbType)
      addToast({
        type: 'success',
        title: 'Success',
        description: `${dbType === 'postgres' ? 'PostgreSQL' : 'Neo4j'} ${action === 'start' ? 'started' : 'stopped'} successfully`,
      })
      onClose()
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        description: err.message,
      })
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }))
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Manual Database Controls - {app?.name || app?.app_name || 'Unknown App'}
          </DialogTitle>
          <DialogDescription>
            Start or stop PostgreSQL and Neo4j database instances
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* PostgreSQL Section */}
          {postgresInstanceId && (
            <div className="space-y-4 p-4 border rounded-lg">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Database className="h-4 w-4" />
                PostgreSQL
              </h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Instance ID:</span>
                  <span className="font-mono font-medium">{postgresInstanceId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current State:</span>
                  <Badge variant={postgresIsRunning ? 'success' : 'destructive'}>
                    {postgresState}
                  </Badge>
                </div>
                {postgres.host && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Host:</span>
                    <span className="font-medium">{postgres.host}:{postgres.port || '5432'}</span>
                  </div>
                )}
                {(postgres.shared || postgres.is_shared) && (
                  <div className="p-2 rounded bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-xs">
                    <AlertTriangle className="inline h-3 w-3 mr-1" />
                    Shared Resource - {postgres.shared_with?.length > 0 ? `Shared with: ${postgres.shared_with.filter(a => a !== app?.name).join(', ')}` : 'Shared with other applications'}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => handleDbAction('postgres', 'start')}
                  disabled={postgresIsRunning || loading['postgres-start']}
                >
                  <Play className="h-4 w-4 mr-2" />
                  {loading['postgres-start'] ? 'Starting...' : 'Start PostgreSQL'}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDbAction('postgres', 'stop')}
                  disabled={!postgresIsRunning || loading['postgres-stop']}
                >
                  <Square className="h-4 w-4 mr-2" />
                  {loading['postgres-stop'] ? 'Stopping...' : 'Stop PostgreSQL'}
                </Button>
              </div>
            </div>
          )}

          {/* Neo4j Section */}
          {neo4jInstanceId && (
            <>
              {postgresInstanceId && <Separator />}
              <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  Neo4j
                </h3>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Instance ID:</span>
                    <span className="font-mono font-medium">{neo4jInstanceId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Current State:</span>
                    <Badge variant={neo4jIsRunning ? 'success' : 'destructive'}>
                      {neo4jState}
                    </Badge>
                  </div>
                  {neo4j.host && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Host:</span>
                      <span className="font-medium">{neo4j.host}:{neo4j.port || '7474'}</span>
                    </div>
                  )}
                  {(neo4j.shared || neo4j.is_shared) && (
                    <div className="p-2 rounded bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-xs">
                      <AlertTriangle className="inline h-3 w-3 mr-1" />
                      Shared Resource - {neo4j.shared_with?.length > 0 ? `Shared with: ${neo4j.shared_with.filter(a => a !== app?.name).join(', ')}` : 'Shared with other applications'}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleDbAction('neo4j', 'start')}
                    disabled={neo4jIsRunning || loading['neo4j-start']}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {loading['neo4j-start'] ? 'Starting...' : 'Start Neo4j'}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDbAction('neo4j', 'stop')}
                    disabled={!neo4jIsRunning || loading['neo4j-stop']}
                  >
                    <Square className="h-4 w-4 mr-2" />
                    {loading['neo4j-stop'] ? 'Stopping...' : 'Stop Neo4j'}
                  </Button>
                </div>
              </div>
            </>
          )}

          {!postgresInstanceId && !neo4jInstanceId && (
            <div className="text-center py-8 text-muted-foreground">
              No database instances found for this application
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
