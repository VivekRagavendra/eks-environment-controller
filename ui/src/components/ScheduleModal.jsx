import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"
import { Switch } from "./ui/switch"
import { Separator } from "./ui/separator"
import { Skeleton } from "./ui/skeleton"
import { Button } from "./ui/button"
import { api } from "../lib/api"
import { useToast } from "./ui/toast"
import { Clock, Calendar } from "lucide-react"

export function ScheduleModal({ app, isOpen, onClose }) {
  const [scheduleData, setScheduleData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    if (isOpen && app) {
      fetchScheduleData()
    }
  }, [isOpen, app])

  const fetchScheduleData = async () => {
    try {
      setLoading(true)
      const appName = app.name || app.app_name || app.hostname
      const data = await api.getSchedule(appName)
      setScheduleData(data)
    } catch (err) {
      console.error('Error fetching schedule data:', err)
      addToast({
        type: 'error',
        title: 'Error',
        description: err.message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleToggleEnabled = async (enabled) => {
    try {
      setSaving(true)
      const appName = app.name || app.app_name || app.hostname
      await api.toggleSchedule(appName, enabled)
      setScheduleData({ ...scheduleData, enabled })
      addToast({
        type: 'success',
        title: 'Schedule Updated',
        description: `Scheduling ${enabled ? 'enabled' : 'disabled'} for ${appName}`,
      })
    } catch (err) {
      console.error('Error updating schedule:', err)
      addToast({
        type: 'error',
        title: 'Error',
        description: err.message,
      })
    } finally {
      setSaving(false)
    }
  }

  const formatWeekdays = (weekdays) => {
    if (!weekdays || weekdays.length === 0) return 'None'
    return weekdays.join(', ')
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Schedule - {app?.name || app?.app_name || 'Unknown App'}
          </DialogTitle>
          <DialogDescription>
            Configure auto-scheduling for this application
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        )}

        {!loading && scheduleData && (
          <div className="space-y-6">
            {/* Enable/Disable Toggle */}
            <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
              <div>
                <div className="font-semibold">Enable Scheduling</div>
                <div className="text-sm text-muted-foreground">
                  Automatically start/stop this application based on schedule
                </div>
              </div>
              <Switch
                checked={scheduleData.enabled || false}
                onCheckedChange={handleToggleEnabled}
                disabled={saving}
              />
            </div>

            <Separator />

            {/* Global Schedule (Read-only) */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold">Global Schedule (Read-only)</h3>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Timezone:</span>
                  <span className="font-medium">{scheduleData.timezone || 'IST (Asia/Kolkata)'}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Weekdays Start:</span>
                  <span className="font-medium">
                    {formatWeekdays(scheduleData.weekdays_start)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Weekdays Stop:</span>
                  <span className="font-medium">
                    {formatWeekdays(scheduleData.weekdays_stop)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Start Time:</span>
                  <span className="font-medium">{scheduleData.start_time || '09:00'}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Stop Time:</span>
                  <span className="font-medium">{scheduleData.stop_time || '22:00'}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Weekend Shutdown:</span>
                  <span className="font-medium">
                    {scheduleData.weekend_shutdown ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>
            </div>

            {scheduleData.enabled && (
              <div className="p-4 rounded-lg bg-muted text-sm">
                <div className="font-semibold mb-1">Next Scheduled Action</div>
                <div className="text-muted-foreground">
                  {scheduleData.next_action
                    ? `Will ${scheduleData.next_action.action} at ${scheduleData.next_action.time}`
                    : 'No upcoming scheduled actions'}
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
