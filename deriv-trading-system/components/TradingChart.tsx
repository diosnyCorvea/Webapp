"use client"

import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot } from "recharts"
import type { TradingEngine } from "@/lib/trading-engine"

interface TradingChartProps {
  symbol: string
  engine: TradingEngine | null
  height?: number
}

export default function TradingChart({ symbol, engine, height = 300 }: TradingChartProps) {
  const [chartData, setChartData] = useState<any[]>([])
  const [signals, setSignals] = useState<any[]>([])

  useEffect(() => {
    if (!engine) return

    const interval = setInterval(() => {
      const marketData = engine.getMarketData(symbol)
      if (marketData.length === 0) return

      // Convertir datos de velas para el gráfico
      const formattedData = marketData
        .slice(0, 100) // Últimas 100 velas
        .reverse()
        .map((candle, index) => ({
          index,
          time: new Date(candle.timestamp).toLocaleTimeString(),
          price: candle.close,
          high: candle.high,
          low: candle.low,
          open: candle.open,
          volume: candle.volume || 0,
        }))

      setChartData(formattedData)

      // Obtener operaciones activas para mostrar señales
      const activeOps = engine.getActiveOperations()
      const chartSignals = activeOps
        .filter((op) => op.signal.symbol === symbol)
        .map((op) => ({
          index: formattedData.length - 1, // Última vela
          price: formattedData[formattedData.length - 1]?.price || 0,
          direction: op.signal.direction,
          confidence: op.signal.confidence,
        }))

      setSignals(chartSignals)
    }, 1000)

    return () => clearInterval(interval)
  }, [symbol, engine])

  if (chartData.length === 0) {
    return (
      <div className="chart-container" style={{ height }}>
        <div className="flex items-center justify-center h-full text-slate-400">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p>Cargando datos de {symbol}...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="chart-container" style={{ height }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">{symbol}</h3>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-slate-300">RISE Signal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-slate-300">FALL Signal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-slate-300">Análisis</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} interval="preserveStartEnd" />
          <YAxis stroke="#9CA3AF" fontSize={12} domain={["dataMin - 0.001", "dataMax + 0.001"]} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1F2937",
              border: "1px solid #374151",
              borderRadius: "6px",
              color: "#F9FAFB",
            }}
            formatter={(value: any) => [value.toFixed(5), "Precio"]}
            labelFormatter={(label) => `Tiempo: ${label}`}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#3B82F6"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: "#3B82F6", strokeWidth: 2, fill: "#1F2937" }}
          />

          {/* Mostrar señales en el gráfico */}
          {signals.map((signal, index) => (
            <ReferenceDot
              key={index}
              x={signal.index}
              y={signal.price}
              r={6}
              fill={signal.direction === "RISE" ? "#10B981" : "#EF4444"}
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
