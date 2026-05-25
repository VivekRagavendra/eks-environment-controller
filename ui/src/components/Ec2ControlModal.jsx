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
import { Input } from "./ui/input"
import { Server } from "lucide-react"
import { useToast } from "./ui/toast"
import { api } from "../lib/api"

export function Ec2ControlModal({ isOpen, onClose }) {
  const [instanceId, setInstanceId] = useState("")
  const [loading, setLoading] = useState(false)
  const { addToast } = useToast()

  const handleStart = async () => {
    if (!instanceId.trim()) {
      addToast({
        type: 'error',
        title: 'Error',
        description: 'Please enter an instance ID',
      })
      return
    }

    try {
      setLoading(true)
      await api.startEc2(instanceId.trim())
      addToast({
        type: 'success',
        title: 'Success',
        description: `EC2 instance ${instanceId} started successfully`,
      })
      setInstanceId("")
      onClose()
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        description: err.message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStop = async () => {
    if (!instanceId.trim()) {
      addToast({
        type: 'error',
        title: 'Error',
        description: 'Please enter an instance ID',
      })
      return
    }

    try {
      setLoading(true)
      await api.stopEc2(instanceId.trim())
      addToast({
        type: 'success',
        title: 'Success',
        description: `EC2 instance ${instanceId} stopped successfully`,
      })
      setInstanceId("")
      onClose()
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        description: err.message,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            Manual EC2 Control
          </DialogTitle>
          <DialogDescription>
            Start or stop an EC2 instance directly by instance ID
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              EC2 Instance ID
            </label>
            <Input
              placeholder="i-1234567890abcdef0"
              value={instanceId}
              onChange={(e) => setInstanceId(e.target.value)}
              className="font-mono"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Enter the EC2 instance ID (e.g., i-1234567890abcdef0)
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="default"
            onClick={handleStart}
            disabled={loading || !instanceId.trim()}
          >
            {loading ? 'Starting...' : 'Start Instance'}
          </Button>
          <Button
            variant="destructive"
            onClick={handleStop}
            disabled={loading || !instanceId.trim()}
          >
            {loading ? 'Stopping...' : 'Stop Instance'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
