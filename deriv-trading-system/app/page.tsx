"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import {
  Play,
  Pause,
  Activity,
  DollarSign,
  AlertTriangle,
  RotateCcw,
  BarChart3,
  Zap,
  TrendingUp,
  Settings,
  Eye,
} from "lucide-react"

import { TradingEngine, type TradingConfig } from "@/lib/trading-engine"
import TradingChart from "@/components/TradingChart"
import LogsPanel from "@/components/LogsPanel"

const DEFAULT_CONFIG: TradingConfig = {
  derivAppId: "",
  derivToken: "",
  strategies: [
    {
      id: "momentum",
      name: "Estrategia de Momentum",
      description:
        "Detecta patrones de impulso-corrección-confirmación en 3 fases. Busca secuencias de velas del mismo tipo (impulso), seguidas de corrección y confirmación del movimiento.",
      enabled: true,
      timeframe: "M5",
      expirationMinutes: 5,
      parameters: {
        impulsMinimo: 3,
        minRachaFallos: 1,
        dojiEpsilonPoints: 1.5,
        velasAnalizar: 1000,
      },
    },
  ],
  riskManagement: {
    baseStake: 1.0,
    usePercentage: false,
    stakePercentage: 2.0,
    martingaleEnabled: true,
    maxMartingaleOperations: 2,
    recoveryMode: true,
  },
  multiOperations: false,
  activeAssets: ["R_75", "R_100", "R_50"],
}

const AVAILABLE_ASSETS = [
  { value: "R_10", label: "Volatility 10 Index" },
  { value: "R_25", label: "Volatility 25 Index" },
  { value: "R_50", label: "Volatility 50 Index" },
  { value: "R_75", label: "Volatility 75 Index" },
  { value: "R_100", label: "Volatility 100 Index" },
  { value: "STPIDX", label: "Step Index" },
  { value: "1HZ200V", label: "Step Index 200" },
  { value: "1HZ300V", label: "Step Index 300" },
]

const AVAILABLE_STRATEGIES = [
  {
    id: "momentum",
    name: "Estrategia de Momentum",
    description: "Detecta patrones de impulso-corrección-confirmación en 3 fases",
    status: "active",
  },
  {
    id: "rsi",
    name: "RSI Divergence",
    description: "Detecta divergencias en el RSI para encontrar reversiones",
    status: "coming_soon",
  },
  {
    id: "macd",
    name: "MACD Crossover",
    description: "Utiliza cruces de MACD para señales de entrada",
    status: "coming_soon",
  },
  {
    id: "bollinger",
    name: "Bollinger Bands",
    description: "Opera en los extremos de las Bandas de Bollinger",
    status: "coming_soon",
  },
]

export default function TradingSystemDashboard() {
  const [config, setConfig] = useState<TradingConfig>(DEFAULT_CONFIG)
  const [engine, setEngine] = useState<TradingEngine | null>(null)
  const [systemStatus, setSystemStatus] = useState<any>(null)
  const [logs, setLogs] = useState<Array<{ level: string; message: string; timestamp: number }>>([])
  const [isConfigured, setIsConfigured] = useState(false)
  const [activeOperations, setActiveOperations] = useState<any[]>([])
  const [selectedAsset, setSelectedAsset] = useState("R_75")
  const [metrics, setMetrics] = useState({
    totalTrades: 0,
    winRate: 0,
    totalProfit: 0,
    todayTrades: 0,
  })

  // Inicializar motor cuando la configuración esté lista
  useEffect(() => {
    if (config.derivAppId && config.derivToken && !engine) {
      const newEngine = new TradingEngine(config)

      // Configurar callback de logs
      newEngine.onLog((level, message) => {
        setLogs((prev) => [...prev.slice(-99), { level, message, timestamp: Date.now() }])
      })

      setEngine(newEngine)
      setIsConfigured(true)
    }
  }, [config])

  // Actualizar estado del sistema cada segundo
  useEffect(() => {
    if (!engine) return

    const interval = setInterval(() => {
      const status = engine.getStatus()
      setSystemStatus(status)
      setActiveOperations(engine.getActiveOperations())
    }, 1000)

    return () => clearInterval(interval)
  }, [engine])

  const handleStartSystem = async () => {
    if (!engine) return

    try {
      await engine.start()
    } catch (error) {
      console.error("Error iniciando sistema:", error)
    }
  }

  const handleStopSystem = async () => {
    if (!engine) return

    try {
      await engine.stop()
    } catch (error) {
      console.error("Error deteniendo sistema:", error)
    }
  }

  const handleResetRecovery = () => {
    if (!engine) return
    engine.resetRecovery()
  }

  const handleConfigUpdate = (section: string, field: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      [section]: {
        ...prev[section as keyof TradingConfig],
        [field]: value,
      },
    }))
  }

  const handleStrategyUpdate = (strategyId: string, field: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      strategies: prev.strategies.map((s) => (s.id === strategyId ? { ...s, [field]: value } : s)),
    }))
  }

  const handleStrategyParameterUpdate = (strategyId: string, parameter: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      strategies: prev.strategies.map((s) =>
        s.id === strategyId ? { ...s, parameters: { ...s.parameters, [parameter]: value } } : s,
      ),
    }))
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Deriv Trading System v2.0</h1>
            <p className="text-blue-200 mt-1">Sistema de Trading Automatizado con Estrategias Múltiples</p>
          </div>

          <div className="flex items-center gap-4">
            {isConfigured && (
              <div className="flex items-center gap-2">
                <Badge
                  variant={systemStatus?.isRunning ? "default" : "secondary"}
                  className={systemStatus?.isRunning ? "bg-green-600" : "bg-gray-600"}
                >
                  {systemStatus?.isRunning ? (
                    <>
                      <Activity className="w-3 h-3 mr-1" />
                      ACTIVO
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3 mr-1" />
                      PAUSADO
                    </>
                  )}
                </Badge>

                {systemStatus?.recoveryActive && (
                  <Badge variant="destructive">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    RECOVERY
                  </Badge>
                )}
              </div>
            )}

            {isConfigured && (
              <div className="flex gap-2">
                <Button
                  onClick={systemStatus?.isRunning ? handleStopSystem : handleStartSystem}
                  variant={systemStatus?.isRunning ? "destructive" : "default"}
                  size="sm"
                >
                  {systemStatus?.isRunning ? (
                    <>
                      <Pause className="w-4 h-4 mr-2" />
                      DETENER
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      INICIAR
                    </>
                  )}
                </Button>

                {systemStatus?.recoveryActive && (
                  <Button onClick={handleResetRecovery} variant="outline" size="sm">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    RESET RECOVERY
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Status Cards */}
        {isConfigured && systemStatus && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Operaciones Activas</p>
                    <p className="text-2xl font-bold text-white">{systemStatus.activeOperations}</p>
                  </div>
                  <Activity className="w-8 h-8 text-blue-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Assets Conectados</p>
                    <p className="text-2xl font-bold text-white">{systemStatus.connectedAssets}</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-green-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Recovery Amount</p>
                    <p className="text-2xl font-bold text-white">
                      ${systemStatus.recoveryAmount?.toFixed(2) || "0.00"}
                    </p>
                  </div>
                  <DollarSign className={`w-8 h-8 ${systemStatus.recoveryActive ? "text-red-400" : "text-gray-400"}`} />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Estrategias</p>
                    <p className="text-2xl font-bold text-white">{systemStatus.strategiesCount}</p>
                  </div>
                  <Zap className="w-8 h-8 text-yellow-400" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <Tabs defaultValue={isConfigured ? "dashboard" : "config"} className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-slate-800/50">
            <TabsTrigger value="config">
              <Settings className="w-4 h-4 mr-2" />
              Configuración
            </TabsTrigger>
            <TabsTrigger value="dashboard" disabled={!isConfigured}>
              <Activity className="w-4 h-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="strategies" disabled={!isConfigured}>
              <Zap className="w-4 h-4 mr-2" />
              Estrategias
            </TabsTrigger>
            <TabsTrigger value="chart" disabled={!isConfigured}>
              <TrendingUp className="w-4 h-4 mr-2" />
              Gráfico
            </TabsTrigger>
            <TabsTrigger value="logs" disabled={!isConfigured}>
              <Eye className="w-4 h-4 mr-2" />
              Logs
            </TabsTrigger>
          </TabsList>

          {/* Configuración */}
          <TabsContent value="config" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Configuración Deriv */}
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Configuración Deriv</CardTitle>
                  <CardDescription>Credenciales y conexión al broker</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="appId">App ID</Label>
                    <Input
                      id="appId"
                      value={config.derivAppId}
                      onChange={(e) => setConfig((prev) => ({ ...prev, derivAppId: e.target.value }))}
                      placeholder="Ej: 12345"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>

                  <div>
                    <Label htmlFor="token">API Token</Label>
                    <Input
                      id="token"
                      type="password"
                      value={config.derivToken}
                      onChange={(e) => setConfig((prev) => ({ ...prev, derivToken: e.target.value }))}
                      placeholder="Token de API de Deriv"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>

                  <Alert className="bg-blue-900/20 border-blue-700">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-blue-200">
                      Obtén tus credenciales en{" "}
                      <a
                        href="https://app.deriv.com/account/api-token"
                        target="_blank"
                        className="underline"
                        rel="noreferrer"
                      >
                        app.deriv.com/account/api-token
                      </a>
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              {/* Gestión de Riesgo */}
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Gestión de Riesgo</CardTitle>
                  <CardDescription>Configuración de stakes y recovery</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="usePercentage">Usar % del Balance</Label>
                    <Switch
                      id="usePercentage"
                      checked={config.riskManagement.usePercentage}
                      onCheckedChange={(checked) => handleConfigUpdate("riskManagement", "usePercentage", checked)}
                    />
                  </div>

                  {config.riskManagement.usePercentage ? (
                    <div>
                      <Label htmlFor="stakePercentage">Porcentaje del Balance (%)</Label>
                      <Input
                        id="stakePercentage"
                        type="number"
                        value={config.riskManagement.stakePercentage}
                        onChange={(e) =>
                          handleConfigUpdate("riskManagement", "stakePercentage", Number.parseFloat(e.target.value))
                        }
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                    </div>
                  ) : (
                    <div>
                      <Label htmlFor="baseStake">Stake Base (USD)</Label>
                      <Input
                        id="baseStake"
                        type="number"
                        step="0.01"
                        value={config.riskManagement.baseStake}
                        onChange={(e) =>
                          handleConfigUpdate("riskManagement", "baseStake", Number.parseFloat(e.target.value))
                        }
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <Label htmlFor="martingaleEnabled">Martingala Habilitada</Label>
                    <Switch
                      id="martingaleEnabled"
                      checked={config.riskManagement.martingaleEnabled}
                      onCheckedChange={(checked) => handleConfigUpdate("riskManagement", "martingaleEnabled", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="multiOperations">Multi-operaciones</Label>
                    <Switch
                      id="multiOperations"
                      checked={config.multiOperations}
                      onCheckedChange={(checked) => setConfig((prev) => ({ ...prev, multiOperations: checked }))}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Assets Activos */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Assets Activos</CardTitle>
                <CardDescription>Selecciona los activos donde ejecutar las estrategias</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {AVAILABLE_ASSETS.map((asset) => (
                    <div key={asset.value} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={asset.value}
                        checked={config.activeAssets.includes(asset.value)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setConfig((prev) => ({
                              ...prev,
                              activeAssets: [...prev.activeAssets, asset.value],
                            }))
                          } else {
                            setConfig((prev) => ({
                              ...prev,
                              activeAssets: prev.activeAssets.filter((a) => a !== asset.value),
                            }))
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                      <label htmlFor={asset.value} className="text-sm text-white">
                        {asset.label}
                      </label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Dashboard */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Métricas de Performance */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400">Total Trades</p>
                      <p className="text-2xl font-bold text-white">{metrics.totalTrades}</p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-blue-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400">Win Rate</p>
                      <p className="text-2xl font-bold text-white">{metrics.winRate.toFixed(1)}%</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-400" />
                  </div>
                  <Progress value={metrics.winRate} className="mt-2" />
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400">Total P&L</p>
                      <p
                        className={`text-2xl font-bold ${metrics.totalProfit >= 0 ? "text-green-400" : "text-red-400"}`}
                      >
                        ${metrics.totalProfit.toFixed(2)}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-yellow-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400">Trades Hoy</p>
                      <p className="text-2xl font-bold text-white">{metrics.todayTrades}</p>
                    </div>
                    <Activity className="w-8 h-8 text-purple-400" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Operaciones Activas */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Operaciones Activas</CardTitle>
                <CardDescription>Estado actual de las operaciones en curso</CardDescription>
              </CardHeader>
              <CardContent>
                {activeOperations.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">No hay operaciones activas</div>
                ) : (
                  <div className="space-y-3">
                    {activeOperations.map((operation) => (
                      <div
                        key={operation.id}
                        className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <Badge variant={operation.signal.direction === "RISE" ? "default" : "destructive"}>
                            {operation.signal.direction === "RISE" ? "📈 RISE" : "📉 FALL"}
                          </Badge>
                          <span className="text-white">{operation.signal.symbol}</span>
                          <span className="text-slate-400 text-sm">{operation.signal.reason}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-white">${operation.stake.toFixed(2)}</span>
                          <Badge variant="outline" className="text-yellow-400">
                            PENDING
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recovery Status */}
            {systemStatus?.recoveryActive && (
              <Card className="bg-red-900/20 border-red-700">
                <CardHeader>
                  <CardTitle className="text-red-300 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Sistema de Recovery Activo
                  </CardTitle>
                  <CardDescription className="text-red-200">
                    El sistema está en modo recovery para recuperar pérdidas anteriores
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label className="text-red-200">Pérdidas Acumuladas</Label>
                      <p className="text-2xl font-bold text-red-300">
                        ${systemStatus.recoveryAmount?.toFixed(2) || "0.00"}
                      </p>
                    </div>
                    <div>
                      <Label className="text-red-200">Beneficio Objetivo</Label>
                      <p className="text-2xl font-bold text-red-300">
                        ${systemStatus.targetProfit?.toFixed(2) || "0.00"}
                      </p>
                    </div>
                    <div>
                      <Label className="text-red-200">Total a Recuperar</Label>
                      <p className="text-2xl font-bold text-red-300">
                        ${((systemStatus.recoveryAmount || 0) + (systemStatus.targetProfit || 0)).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Estrategias */}
          <TabsContent value="strategies" className="space-y-6">
            {/* Lista de Estrategias Disponibles */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Estrategias Disponibles</CardTitle>
                <CardDescription>Selecciona y configura las estrategias de trading</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {AVAILABLE_STRATEGIES.map((strategy) => (
                    <div
                      key={strategy.id}
                      className={`p-4 rounded-lg border ${
                        strategy.status === "active"
                          ? "border-green-600 bg-green-900/20"
                          : "border-slate-600 bg-slate-700/30"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-white">{strategy.name}</h3>
                        <Badge
                          variant={strategy.status === "active" ? "default" : "secondary"}
                          className={strategy.status === "active" ? "bg-green-600" : "bg-gray-600"}
                        >
                          {strategy.status === "active" ? "ACTIVA" : "PRÓXIMAMENTE"}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-400 mb-3">{strategy.description}</p>
                      {strategy.status === "active" && (
                        <Button size="sm" variant="outline" className="w-full bg-transparent">
                          Configurar
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Configuración de Estrategia Activa */}
            {config.strategies.map((strategy) => (
              <Card key={strategy.id} className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-white">{strategy.name}</CardTitle>
                      <CardDescription className="mt-2">{strategy.description}</CardDescription>
                    </div>
                    <Switch
                      checked={strategy.enabled}
                      onCheckedChange={(checked) => handleStrategyUpdate(strategy.id, "enabled", checked)}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Timeframe</Label>
                      <Select
                        value={strategy.timeframe}
                        onValueChange={(value) => handleStrategyUpdate(strategy.id, "timeframe", value)}
                      >
                        <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="M1">1 Minuto</SelectItem>
                          <SelectItem value="M2">2 Minutos</SelectItem>
                          <SelectItem value="M5">5 Minutos</SelectItem>
                          <SelectItem value="M15">15 Minutos</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Expiración (minutos)</Label>
                      <Select
                        value={strategy.expirationMinutes.toString()}
                        onValueChange={(value) =>
                          handleStrategyUpdate(strategy.id, "expirationMinutes", Number.parseInt(value))
                        }
                      >
                        <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Minuto</SelectItem>
                          <SelectItem value="2">2 Minutos</SelectItem>
                          <SelectItem value="5">5 Minutos</SelectItem>
                          <SelectItem value="15">15 Minutos</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Parámetros específicos de Momentum */}
                  {strategy.id === "momentum" && (
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-600">
                      <div>
                        <Label>Impulso Mínimo</Label>
                        <Input
                          type="number"
                          value={strategy.parameters.impulsMinimo}
                          onChange={(e) =>
                            handleStrategyParameterUpdate(strategy.id, "impulsMinimo", Number.parseInt(e.target.value))
                          }
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                        <p className="text-xs text-slate-400 mt-1">
                          Mínimo de velas consecutivas para detectar impulso
                        </p>
                      </div>

                      <div>
                        <Label>RPC Mínimo</Label>
                        <Input
                          type="number"
                          value={strategy.parameters.minRachaFallos}
                          onChange={(e) =>
                            handleStrategyParameterUpdate(
                              strategy.id,
                              "minRachaFallos",
                              Number.parseInt(e.target.value),
                            )
                          }
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                        <p className="text-xs text-slate-400 mt-1">Racha mínima de fallos previos consecutivos</p>
                      </div>

                      <div>
                        <Label>Epsilon Doji (puntos)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={strategy.parameters.dojiEpsilonPoints}
                          onChange={(e) =>
                            handleStrategyParameterUpdate(
                              strategy.id,
                              "dojiEpsilonPoints",
                              Number.parseFloat(e.target.value),
                            )
                          }
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                        <p className="text-xs text-slate-400 mt-1">Tolerancia para detectar velas doji</p>
                      </div>

                      <div>
                        <Label>Velas a Analizar</Label>
                        <Input
                          type="number"
                          value={strategy.parameters.velasAnalizar}
                          onChange={(e) =>
                            handleStrategyParameterUpdate(strategy.id, "velasAnalizar", Number.parseInt(e.target.value))
                          }
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                        <p className="text-xs text-slate-400 mt-1">Cantidad de velas históricas para análisis</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 p-3 bg-slate-700/30 rounded-lg">
                    <div className="strategy-pattern"></div>
                    <div className="flex-1">
                      <p className="text-sm text-white">Patrón de 3 fases:</p>
                      <p className="text-xs text-slate-400">
                        <span className="text-green-400">■ Impulso</span> →
                        <span className="text-yellow-400"> ■ Corrección</span> →
                        <span className="text-red-400"> ■ Confirmación</span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Gráfico */}
          <TabsContent value="chart" className="space-y-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Gráfico en Tiempo Real</CardTitle>
                  <Select value={selectedAsset} onValueChange={setSelectedAsset}>
                    <SelectTrigger className="w-48 bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AVAILABLE_ASSETS.map((asset) => (
                        <SelectItem key={asset.value} value={asset.value}>
                          {asset.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <TradingChart symbol={selectedAsset} engine={engine} height={400} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs */}
          <TabsContent value="logs">
            <LogsPanel logs={logs} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
