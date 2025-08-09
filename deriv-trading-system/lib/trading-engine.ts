export interface TradingConfig {
  derivAppId: string
  derivToken: string
  strategies: StrategyConfig[]
  riskManagement: RiskConfig
  multiOperations: boolean
  activeAssets: string[]
}

export interface StrategyConfig {
  id: string
  name: string
  description: string
  enabled: boolean
  timeframe: "M1" | "M2" | "M5" | "M15"
  expirationMinutes: 1 | 2 | 5 | 15
  parameters: Record<string, any>
}

export interface RiskConfig {
  baseStake: number
  usePercentage: boolean
  stakePercentage: number
  martingaleEnabled: boolean
  maxMartingaleOperations: number
  recoveryMode: boolean
}

export interface Candle {
  timestamp: number
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

export interface TradeSignal {
  strategyId: string
  symbol: string
  direction: "RISE" | "FALL"
  confidence: number
  timestamp: number
  reason: string
  patternData?: any
}

export interface TradeResult {
  id: string
  signal: TradeSignal
  stake: number
  payout: number
  profit: number
  status: "won" | "lost" | "pending"
  timestamp: number
  contractId?: string
}

// Estrategia Base
export abstract class BaseStrategy {
  abstract id: string
  abstract name: string
  abstract description: string

  constructor(protected config: StrategyConfig) {}

  abstract analyze(candles: Candle[]): TradeSignal | null
  abstract validateSignal(signal: TradeSignal, marketData: any): boolean
}

// Estrategia de Momentum (migrada desde MT5)
export class MomentumStrategy extends BaseStrategy {
  id = "momentum"
  name = "Estrategia de Momentum"
  description =
    "Detecta patrones de impulso-corrección-confirmación en 3 fases. Busca secuencias de velas del mismo tipo (impulso), seguidas de corrección y confirmación del movimiento."

  private readonly DEFAULT_PARAMS = {
    impulsMinimo: 3,
    minRachaFallos: 1,
    dojiEpsilonPoints: 1.5,
    velasAnalizar: 1000,
  }

  analyze(candles: Candle[]): TradeSignal | null {
    if (candles.length < 50) return null

    const params = { ...this.DEFAULT_PARAMS, ...this.config.parameters }

    try {
      const pattern = this.detectarPatronEn(0, candles, params)
      if (!pattern) return null

      const rpc = this.contarFallosPrevios(pattern.inicioImpulso, candles, params)
      if (rpc < params.minRachaFallos) return null

      // Verificar que la vela de confirmación esté cerrada
      if (!this.isBarClosed(pattern.velaConfirmacion, candles)) return null

      const direction = pattern.tipoAlcista ? "RISE" : "FALL"
      const confidence = this.calculateConfidence(pattern, rpc)

      return {
        strategyId: this.id,
        symbol: "", // Se asignará por el motor principal
        direction,
        confidence,
        timestamp: Date.now(),
        reason: `Momentum ${pattern.tipoAlcista ? "ALCISTA" : "BAJISTA"} - Impulso: ${pattern.lenImpulso}v, RPC: ${rpc}`,
        patternData: { ...pattern, rpc },
      }
    } catch (error) {
      console.error("Error en análisis de momentum:", error)
      return null
    }
  }

  validateSignal(signal: TradeSignal, marketData: any): boolean {
    // Validaciones adicionales antes de ejecutar la operación
    if (!signal.patternData) return false
    if (signal.confidence < 0.6) return false
    return true
  }

  private detectarPatronEn(indiceInicio: number, candles: Candle[], params: any) {
    const usable = Math.min(params.velasAnalizar, candles.length)
    const maxIndex = usable - 1

    if (indiceInicio > maxIndex - 2) return null

    // 1) IMPULSO: Detectar secuencia de velas del mismo tipo
    let tipoImp = 0,
      lenImp = 0,
      iniImp = -1

    for (let i = indiceInicio; i <= maxIndex; i++) {
      const s = this.candleSignBody(candles[i], params.dojiEpsilonPoints)

      if (lenImp === 0) {
        if (s === 0) continue // Saltar dojis
        tipoImp = s
        lenImp = 1
        iniImp = i
      } else {
        const sUse = s === 0 ? tipoImp : s // Tratar doji como continuación
        if (sUse === tipoImp) {
          lenImp++
          iniImp = i // Actualizar inicio al último
        } else break
      }
    }

    if (lenImp < params.impulsMinimo) return null

    const finImp = indiceInicio
    const alcista = tipoImp > 0

    // 2) CORRECCIÓN: Buscar pullback contrario
    const lenCorReq = Math.max(lenImp - 2, 1)
    const iniCor = finImp - 1
    let finCor = iniCor
    let recogidas = 0
    let idx = iniCor

    while (idx >= 0 && recogidas < lenCorReq) {
      const s = this.candleSignBody(candles[idx], params.dojiEpsilonPoints)
      const sUse = s === 0 ? -tipoImp : s // Doji como contrario en corrección

      if (sUse !== -tipoImp) break
      recogidas++
      finCor = idx
      idx--
    }

    if (recogidas < lenCorReq || finCor < 0) return null

    // 3) CONFIRMACIÓN: Vela siguiente al final de corrección
    const velaConf = finCor - 1
    if (velaConf < 0) return null

    return {
      inicioImpulso: iniImp,
      finImpulso: finImp,
      inicioCorreccion: iniCor,
      finCorreccion: finCor,
      velaConfirmacion: velaConf,
      tipoAlcista: alcista,
      lenImpulso: lenImp,
      timestamp: candles[velaConf]?.timestamp || Date.now(),
    }
  }

  private candleSignBody(candle: Candle, epsilonPoints: number): number {
    const diff = candle.close - candle.open
    const epsilon = epsilonPoints * 0.00001 // Ajustar según el activo

    if (diff > epsilon) return 1 // Alcista
    if (diff < -epsilon) return -1 // Bajista
    return 0 // Doji
  }

  private contarFallosPrevios(indiceRef: number, candles: Candle[], params: any): number {
    let fallos = 0
    const usable = Math.min(params.velasAnalizar, candles.length)

    for (let i = indiceRef + 1; i < usable - 5; ) {
      const p = this.detectarPatronEn(i, candles, params)
      if (p) {
        const confirmacion = this.candleSignBody(candles[p.velaConfirmacion], params.dojiEpsilonPoints)
        if (confirmacion !== 0) {
          const exitoso = confirmacion === (p.tipoAlcista ? 1 : -1)
          if (!exitoso) fallos++
          else break
        }
        i = p.inicioImpulso + 1
      } else {
        i++
      }
    }

    return fallos
  }

  private isBarClosed(index: number, candles: Candle[]): boolean {
    if (index >= 1) return true // Barras históricas están cerradas

    // Para la barra actual (index 0), verificar si ha pasado el tiempo del timeframe
    const currentTime = Date.now()
    const barTime = candles[0]?.timestamp || 0
    const timeframeMs = this.getTimeframeMs()

    return currentTime >= barTime + timeframeMs
  }

  private getTimeframeMs(): number {
    const timeframeMap = {
      M1: 60 * 1000,
      M2: 2 * 60 * 1000,
      M5: 5 * 60 * 1000,
      M15: 15 * 60 * 1000,
    }
    return timeframeMap[this.config.timeframe] || 60 * 1000
  }

  private calculateConfidence(pattern: any, rpc: number): number {
    let confidence = 0.5

    // Más confianza con impulsos más largos
    confidence += Math.min(pattern.lenImpulso * 0.1, 0.3)

    // Más confianza con más RPC
    confidence += Math.min(rpc * 0.15, 0.3)

    return Math.min(confidence, 1.0)
  }
}

// Motor Principal de Trading
export class TradingEngine {
  private ws: any = null
  private strategies: Map<string, BaseStrategy> = new Map()
  private marketData: Map<string, Candle[]> = new Map()
  private activeOperations: Map<string, TradeResult> = new Map()
  private config: TradingConfig
  private isRunning = false
  private payoutCache = new Map<string, { payout: number; timestamp: number }>()

  // Recovery System
  private recoveryState = {
    active: false,
    pendingAmount: 0,
    targetProfit: 0,
  }

  constructor(config: TradingConfig) {
    this.config = config
    this.initializeStrategies()
  }

  private initializeStrategies() {
    // Registrar estrategia de momentum
    const momentumConfig = this.config.strategies.find((s) => s.id === "momentum")
    if (momentumConfig) {
      this.strategies.set("momentum", new MomentumStrategy(momentumConfig))
    }
  }

  async start(): Promise<void> {
    try {
      await this.connectToDerivWS()
      await this.authorize()
      await this.subscribeToMarketData()
      this.isRunning = true
      this.log("info", "🚀 Motor de trading iniciado correctamente")
    } catch (error) {
      this.log("error", `❌ Error al iniciar motor: ${error}`)
      throw error
    }
  }

  async stop(): Promise<void> {
    this.isRunning = false
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.log("info", "⏹️ Motor de trading detenido")
  }

  private async connectToDerivWS(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Simulación de WebSocket para el navegador
      if (typeof window !== "undefined") {
        const wsUrl = `wss://ws.deriv.com/websockets/v3?app_id=${this.config.derivAppId}`
        this.ws = new WebSocket(wsUrl)

        const timeout = setTimeout(() => {
          reject(new Error("Timeout conectando a Deriv WebSocket"))
        }, 10000)

        this.ws.onopen = () => {
          clearTimeout(timeout)
          this.log("info", "✅ Conectado a Deriv WebSocket")
          resolve()
        }

        this.ws.onerror = (error: any) => {
          clearTimeout(timeout)
          reject(error)
        }

        this.ws.onmessage = (event: MessageEvent) => {
          this.handleWebSocketMessage(event.data)
        }
      } else {
        // Para servidor Node.js
        resolve()
      }
    })
  }

  private async authorize(): Promise<void> {
    return this.sendAndWait(
      {
        authorize: this.config.derivToken,
      },
      "authorize",
    )
  }

  private async subscribeToMarketData(): Promise<void> {
    for (const symbol of this.config.activeAssets) {
      await this.subscribeToTicks(symbol)
      await this.getHistoricalData(symbol)
    }
  }

  private async subscribeToTicks(symbol: string): Promise<void> {
    if (!this.ws) throw new Error("WebSocket no conectado")

    if (this.ws.send) {
      this.ws.send(
        JSON.stringify({
          ticks: symbol,
          subscribe: 1,
        }),
      )
    }

    this.log("info", `📊 Suscrito a ticks de ${symbol}`)
  }

  private async getHistoricalData(symbol: string): Promise<void> {
    const candles = await this.sendAndWait(
      {
        ticks_history: symbol,
        adjust_start_time: 1,
        count: 1000,
        end: "latest",
        granularity: this.getGranularityFromTimeframe(),
        style: "candles",
      },
      "candles",
    )

    if (candles.candles) {
      const formattedCandles: Candle[] = candles.candles.map((c: any) => ({
        timestamp: c.epoch * 1000,
        open: Number.parseFloat(c.open),
        high: Number.parseFloat(c.high),
        low: Number.parseFloat(c.low),
        close: Number.parseFloat(c.close),
      }))

      this.marketData.set(symbol, formattedCandles)
      this.log("info", `📈 Datos históricos cargados para ${symbol}: ${formattedCandles.length} velas`)
    }
  }

  private handleWebSocketMessage(data: string): void {
    try {
      const message = JSON.parse(data)

      if (message.tick) {
        this.processTick(message.tick)
      } else if (message.proposal_open_contract) {
        this.processContractUpdate(message.proposal_open_contract)
      }
    } catch (error) {
      this.log("error", `Error procesando mensaje WS: ${error}`)
    }
  }

  private processTick(tick: any): void {
    const symbol = tick.symbol
    const price = Number.parseFloat(tick.quote)
    const timestamp = tick.epoch * 1000

    // Actualizar datos de mercado
    this.updateMarketData(symbol, price, timestamp)

    // Analizar señales si el sistema está activo
    if (this.isRunning && this.shouldAnalyzeSignal(symbol)) {
      this.analyzeMarketData(symbol)
    }
  }

  private updateMarketData(symbol: string, price: number, timestamp: number): void {
    let candles = this.marketData.get(symbol) || []

    // Lógica para formar velas basada en timeframe
    const timeframeMs = this.getTimeframeMs()
    const currentCandle = candles[0]

    if (!currentCandle || timestamp - currentCandle.timestamp >= timeframeMs) {
      // Nueva vela
      const newCandle: Candle = {
        timestamp,
        open: price,
        high: price,
        low: price,
        close: price,
      }
      candles.unshift(newCandle)
    } else {
      // Actualizar vela actual
      currentCandle.high = Math.max(currentCandle.high, price)
      currentCandle.low = Math.min(currentCandle.low, price)
      currentCandle.close = price
    }

    // Mantener solo las últimas 1000 velas
    if (candles.length > 1000) {
      candles = candles.slice(0, 1000)
    }

    this.marketData.set(symbol, candles)
  }

  private async analyzeMarketData(symbol: string): Promise<void> {
    const candles = this.marketData.get(symbol)
    if (!candles || candles.length < 50) return

    // Ejecutar todas las estrategias habilitadas
    for (const [strategyId, strategy] of this.strategies) {
      if (!this.isStrategyEnabled(strategyId)) continue

      try {
        const signal = strategy.analyze(candles)
        if (!signal) continue

        signal.symbol = symbol

        if (strategy.validateSignal(signal, { candles })) {
          await this.executeSignal(signal)
        }
      } catch (error) {
        this.log("error", `Error en estrategia ${strategyId}: ${error}`)
      }
    }
  }

  private async executeSignal(signal: TradeSignal): Promise<void> {
    // Verificar si se permiten múltiples operaciones
    if (!this.config.multiOperations && this.activeOperations.size > 0) {
      this.log("warning", `⚠️ Señal ignorada - operación activa y multi-operaciones deshabilitadas`)
      return
    }

    try {
      // Obtener payout real
      const payout = await this.getContractPayout(signal.symbol, signal.direction)

      // Calcular stake
      const stake = this.calculateStake(payout)

      // Ejecutar operación
      const trade = await this.executeTrade(signal, stake, payout)

      if (trade) {
        this.activeOperations.set(trade.id, trade)
        this.log(
          "success",
          `✅ Operación ejecutada: ${signal.direction} ${signal.symbol} - Stake: $${stake} - Payout: ${(payout * 100).toFixed(2)}%`,
        )
        this.log("info", `📋 Razón: ${signal.reason}`)
      }
    } catch (error) {
      this.log("error", `❌ Error ejecutando señal: ${error}`)
    }
  }

  private async getContractPayout(symbol: string, direction: string): Promise<number> {
    const cacheKey = `${symbol}_${direction}_${this.config.strategies[0]?.expirationMinutes || 5}`

    // Verificar cache (válido por 5 minutos)
    const cached = this.payoutCache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
      return cached.payout
    }

    try {
      const proposal = await this.sendAndWait(
        {
          proposal: 1,
          amount: this.config.riskManagement.baseStake,
          basis: "stake",
          contract_type: direction === "RISE" ? "CALL" : "PUT",
          currency: "USD",
          duration: this.config.strategies[0]?.expirationMinutes || 5,
          duration_unit: "m",
          symbol: symbol,
        },
        "proposal",
      )

      if (proposal.proposal?.payout) {
        const payoutAmount = Number.parseFloat(proposal.proposal.payout)
        const stake = this.config.riskManagement.baseStake
        const payoutPercentage = (payoutAmount - stake) / stake

        // Guardar en cache
        this.payoutCache.set(cacheKey, {
          payout: payoutPercentage,
          timestamp: Date.now(),
        })

        this.log("info", `💰 Payout obtenido para ${symbol}: ${(payoutPercentage * 100).toFixed(2)}%`)
        return payoutPercentage
      }
    } catch (error) {
      this.log("warning", `⚠️ Error obteniendo payout para ${symbol}, usando default: ${error}`)
    }

    // Payout por defecto según el símbolo
    const defaultPayouts: Record<string, number> = {
      R_10: 0.95,
      R_25: 0.9,
      R_50: 0.85,
      R_75: 0.82,
      R_100: 0.8,
      STPIDX: 0.88,
      "1HZ200V": 0.85,
      "1HZ300V": 0.83,
    }

    return defaultPayouts[symbol] || 0.8
  }

  private calculateStake(payout: number): number {
    const config = this.config.riskManagement
    let stake = config.baseStake

    // Usar porcentaje del balance si está habilitado
    if (config.usePercentage) {
      // Aquí deberías obtener el balance real de Deriv
      const balance = 1000 // Placeholder
      stake = (balance * config.stakePercentage) / 100
    }

    // Aplicar recovery si está activo
    if (this.recoveryState.active) {
      const totalToRecover = this.recoveryState.pendingAmount + this.recoveryState.targetProfit
      stake = Math.max(stake, totalToRecover / payout)
      this.log(
        "info",
        `🔄 Recovery activo - Stake calculado: $${stake.toFixed(2)} para recuperar $${totalToRecover.toFixed(2)}`,
      )
    }

    return Math.round(stake * 100) / 100
  }

  private async executeTrade(signal: TradeSignal, stake: number, payout: number): Promise<TradeResult | null> {
    try {
      const contractType = signal.direction === "RISE" ? "CALL" : "PUT"
      const expirationMinutes = this.config.strategies.find((s) => s.id === signal.strategyId)?.expirationMinutes || 5

      const buyResponse = await this.sendAndWait(
        {
          buy: 1,
          price: stake,
          parameters: {
            amount: stake,
            basis: "stake",
            contract_type: contractType,
            currency: "USD",
            duration: expirationMinutes,
            duration_unit: "m",
            symbol: signal.symbol,
          },
        },
        "buy",
      )

      if (buyResponse.buy) {
        const tradeId = `${Date.now()}_${signal.symbol}_${signal.direction}`
        const contractId = buyResponse.buy.contract_id

        // Suscribirse a actualizaciones del contrato
        this.subscribeToContractUpdates(contractId)

        const trade: TradeResult = {
          id: tradeId,
          signal,
          stake,
          payout,
          profit: 0,
          status: "pending",
          timestamp: Date.now(),
          contractId,
        }

        return trade
      }
    } catch (error) {
      this.log("error", `❌ Error ejecutando trade: ${error}`)
    }

    return null
  }

  private subscribeToContractUpdates(contractId: string): void {
    if (!this.ws || !this.ws.send) return

    this.ws.send(
      JSON.stringify({
        proposal_open_contract: 1,
        contract_id: contractId,
        subscribe: 1,
      }),
    )
  }

  private processContractUpdate(contract: any): void {
    if (!contract.is_sold) return

    // Buscar la operación activa
    let trade: TradeResult | null = null
    for (const [id, t] of this.activeOperations) {
      if (t.contractId === contract.contract_id) {
        trade = t
        break
      }
    }

    if (!trade) return

    // Actualizar resultado
    trade.profit = Number.parseFloat(contract.profit || "0")
    trade.status = trade.profit >= 0 ? "won" : "lost"

    this.log(
      trade.status === "won" ? "success" : "error",
      `${trade.status === "won" ? "🎉" : "💸"} Resultado: ${trade.signal.direction} ${trade.signal.symbol} - ${trade.status.toUpperCase()} - P&L: $${trade.profit.toFixed(2)}`,
    )

    // Actualizar sistema de recovery
    this.updateRecoverySystem(trade)

    // Aplicar martingala si es necesario
    if (trade.status === "lost" && this.config.riskManagement.martingaleEnabled) {
      this.applyMartingale(trade)
    }

    // Remover de operaciones activas
    this.activeOperations.delete(trade.id)
  }

  private updateRecoverySystem(trade: TradeResult): void {
    const config = this.config.riskManagement

    if (trade.profit >= 0) {
      // Operación ganadora - resetear recovery
      if (this.recoveryState.active) {
        this.log("success", `🎯 Recovery completado - Recuperado: $${this.recoveryState.pendingAmount.toFixed(2)}`)
        this.recoveryState.active = false
        this.recoveryState.pendingAmount = 0
        this.recoveryState.targetProfit = 0
      }
    } else {
      // Operación perdedora - activar/actualizar recovery
      if (!this.recoveryState.active) {
        this.recoveryState.active = true
        this.recoveryState.pendingAmount = Math.abs(trade.profit)
        this.recoveryState.targetProfit = trade.stake * trade.payout
        this.log(
          "info",
          `🔄 Recovery activado - Pérdida: $${this.recoveryState.pendingAmount.toFixed(2)}, Objetivo: $${this.recoveryState.targetProfit.toFixed(2)}`,
        )
      } else {
        this.recoveryState.pendingAmount += Math.abs(trade.profit)
        this.log("info", `🔄 Recovery actualizado - Total pérdidas: $${this.recoveryState.pendingAmount.toFixed(2)}`)
      }
    }
  }

  private async applyMartingale(lossTrade: TradeResult): Promise<void> {
    const config = this.config.riskManagement
    if (!config.martingaleEnabled || this.activeOperations.size >= config.maxMartingaleOperations) {
      return
    }

    this.log("info", "🎲 Aplicando martingala...")

    // Calcular stake de martingala con payout real
    const payout = await this.getContractPayout(lossTrade.signal.symbol, lossTrade.signal.direction)
    const targetProfit = lossTrade.stake * lossTrade.payout
    const totalToRecover = Math.abs(lossTrade.profit) + targetProfit
    const martingaleStake = totalToRecover / payout

    this.log(
      "info",
      `🎯 Martingala: Recuperar $${totalToRecover.toFixed(2)} con stake $${martingaleStake.toFixed(2)} (payout: ${(payout * 100).toFixed(2)}%)`,
    )

    // Ejecutar operación de martingala
    const martingaleTrade = await this.executeTrade(lossTrade.signal, martingaleStake, payout)
    if (martingaleTrade) {
      this.activeOperations.set(martingaleTrade.id, martingaleTrade)
    }
  }

  private sendAndWait(payload: any, expectedMsgType: string, timeoutMs = 15000): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.ws) {
        reject(new Error("WebSocket no conectado"))
        return
      }

      const timer = setTimeout(() => {
        reject(new Error(`Timeout esperando ${expectedMsgType}`))
      }, timeoutMs)

      const messageHandler = (data: string) => {
        try {
          const message = JSON.parse(data)
          if (message.error) {
            clearTimeout(timer)
            if (this.ws.removeEventListener) {
              this.ws.removeEventListener("message", messageHandler)
            }
            reject(new Error(`Deriv error: ${message.error.message}`))
            return
          }
          if (!expectedMsgType || message.msg_type === expectedMsgType) {
            clearTimeout(timer)
            if (this.ws.removeEventListener) {
              this.ws.removeEventListener("message", messageHandler)
            }
            resolve(message)
          }
        } catch (e) {
          // Ignorar errores de parsing
        }
      }

      if (this.ws.addEventListener) {
        this.ws.addEventListener("message", messageHandler)
      }

      if (this.ws.send) {
        this.ws.send(JSON.stringify(payload))
      }
    })
  }

  private shouldAnalyzeSignal(symbol: string): boolean {
    // Evitar análisis demasiado frecuentes
    const lastAnalysis = this.lastAnalysisTime?.get(symbol) || 0
    const now = Date.now()
    const minInterval = 5000 // 5 segundos mínimo entre análisis

    if (now - lastAnalysis < minInterval) return false

    this.lastAnalysisTime = this.lastAnalysisTime || new Map()
    this.lastAnalysisTime.set(symbol, now)
    return true
  }

  private lastAnalysisTime: Map<string, number> | undefined

  private isStrategyEnabled(strategyId: string): boolean {
    const strategy = this.config.strategies.find((s) => s.id === strategyId)
    return strategy?.enabled || false
  }

  private getGranularityFromTimeframe(): number {
    const strategy = this.config.strategies[0]
    if (!strategy) return 60

    const timeframeMap = {
      M1: 60,
      M2: 120,
      M5: 300,
      M15: 900,
    }

    return timeframeMap[strategy.timeframe] || 60
  }

  private getTimeframeMs(): number {
    const strategy = this.config.strategies[0]
    if (!strategy) return 60000

    const timeframeMap = {
      M1: 60 * 1000,
      M2: 2 * 60 * 1000,
      M5: 5 * 60 * 1000,
      M15: 15 * 60 * 1000,
    }

    return timeframeMap[strategy.timeframe] || 60000
  }

  // Sistema de logs
  private logCallbacks: Array<(level: string, message: string) => void> = []

  public onLog(callback: (level: string, message: string) => void): void {
    this.logCallbacks.push(callback)
  }

  private log(level: "info" | "success" | "warning" | "error", message: string): void {
    const timestamp = new Date().toISOString()
    console.log(`[${timestamp}] ${level.toUpperCase()}: ${message}`)

    this.logCallbacks.forEach((callback) => {
      try {
        callback(level, `[${timestamp}] ${message}`)
      } catch (e) {
        // Ignorar errores en callbacks
      }
    })
  }

  // Métodos públicos para la interfaz
  public getStatus() {
    return {
      isRunning: this.isRunning,
      activeOperations: this.activeOperations.size,
      recoveryActive: this.recoveryState.active,
      recoveryAmount: this.recoveryState.pendingAmount,
      targetProfit: this.recoveryState.targetProfit,
      strategiesCount: this.strategies.size,
      connectedAssets: this.marketData.size,
    }
  }

  public getMarketData(symbol: string): Candle[] {
    return this.marketData.get(symbol) || []
  }

  public getActiveOperations(): TradeResult[] {
    return Array.from(this.activeOperations.values())
  }

  public updateConfig(newConfig: Partial<TradingConfig>): void {
    this.config = { ...this.config, ...newConfig }

    // Reinitializar estrategias si cambiaron
    if (newConfig.strategies) {
      this.strategies.clear()
      this.initializeStrategies()
    }
  }

  public resetRecovery(): void {
    const previousAmount = this.recoveryState.pendingAmount
    const previousTarget = this.recoveryState.targetProfit

    this.recoveryState.active = false
    this.recoveryState.pendingAmount = 0
    this.recoveryState.targetProfit = 0

    this.log(
      "info",
      `🔄 Recovery reseteado manualmente - Anterior: $${previousAmount.toFixed(2)} + $${previousTarget.toFixed(2)}`,
    )
  }

  public getPayoutCache(): Array<{ symbol: string; payout: number; timestamp: number }> {
    return Array.from(this.payoutCache.entries()).map(([key, value]) => ({
      symbol: key,
      payout: value.payout,
      timestamp: value.timestamp,
    }))
  }
}
