"use client"

import { useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, Trash2 } from "lucide-react"

interface LogEntry {
  level: string
  message: string
  timestamp: number
}

interface LogsPanelProps {
  logs: LogEntry[]
}

export default function LogsPanel({ logs }: LogsPanelProps) {
  const logsEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [logs])

  const exportLogs = () => {
    const logText = logs
      .map((log) => `[${new Date(log.timestamp).toISOString()}] ${log.level.toUpperCase()}: ${log.message}`)
      .join("\n")

    const blob = new Blob([logText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `trading-logs-${new Date().toISOString().split("T")[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const clearLogs = () => {
    // Esta función debería ser implementada en el componente padre
    console.log("Clear logs requested")
  }

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case "success":
        return "bg-green-600"
      case "error":
        return "bg-red-600"
      case "warning":
        return "bg-yellow-600"
      case "info":
      default:
        return "bg-blue-600"
    }
  }

  const getLevelIcon = (level: string) => {
    switch (level.toLowerCase()) {
      case "success":
        return "✅"
      case "error":
        return "❌"
      case "warning":
        return "⚠️"
      case "info":
      default:
        return "ℹ️"
    }
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700 h-[600px] flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <span>System Logs</span>
            <Badge variant="outline" className="text-slate-300">
              {logs.length} entradas
            </Badge>
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={clearLogs}>
              <Trash2 className="w-4 h-4 mr-1" />
              Limpiar
            </Button>
            <Button variant="outline" size="sm" onClick={exportLogs}>
              <Download className="w-4 h-4 mr-1" />
              Exportar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden">
        <div className="h-full overflow-y-auto px-6 pb-6">
          <div className="space-y-1">
            {logs.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <div className="text-4xl mb-4">📝</div>
                <p>No hay logs disponibles</p>
                <p className="text-sm mt-2">Los logs aparecerán aquí cuando el sistema esté activo</p>
              </div>
            ) : (
              logs.map((log, index) => (
                <div key={index} className={`log-entry ${log.level}`}>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <span className="text-lg">{getLevelIcon(log.level)}</span>
                    </div>
                    <Badge className={`${getLevelColor(log.level)} text-white text-xs px-2 py-0.5 flex-shrink-0`}>
                      {log.level.toUpperCase()}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-slate-400 mb-1">{new Date(log.timestamp).toLocaleString()}</div>
                      <div className="text-sm text-white break-words leading-relaxed">{log.message}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div ref={logsEndRef} />
        </div>
      </CardContent>
    </Card>
  )
}
