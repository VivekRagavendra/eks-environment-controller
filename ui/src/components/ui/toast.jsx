import * as React from "react"
import { cn } from "../../lib/utils"
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from "lucide-react"

const ToastContext = React.createContext()

export function ToastProvider({ children }) {
  const [toasts, setToasts] = React.useState([])

  const addToast = React.useCallback((toast) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast = { id, ...toast }
    setToasts((prev) => [...prev, newToast])
    
    if (toast.duration !== 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, toast.duration || 5000)
    }
    
    return id
  }, [])

  const removeToast = React.useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within ToastProvider")
  }
  return context
}

function Toast({ toast, onClose }) {
  const icons = {
    success: CheckCircle2,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  }
  
  const Icon = icons[toast.type] || Info

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border bg-background p-4 shadow-lg min-w-[300px]",
        toast.type === "success" && "border-green-500",
        toast.type === "error" && "border-red-500",
        toast.type === "warning" && "border-yellow-500",
        toast.type === "info" && "border-blue-500"
      )}
    >
      <Icon
        className={cn(
          "h-5 w-5",
          toast.type === "success" && "text-green-500",
          toast.type === "error" && "text-red-500",
          toast.type === "warning" && "text-yellow-500",
          toast.type === "info" && "text-blue-500"
        )}
      />
      <div className="flex-1">
        {toast.title && <div className="font-semibold">{toast.title}</div>}
        {toast.description && (
          <div className="text-sm text-muted-foreground">{toast.description}</div>
        )}
      </div>
      <button
        onClick={onClose}
        className="rounded-sm opacity-70 hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
