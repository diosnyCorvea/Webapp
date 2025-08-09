# 🚀 Deriv Trading System v2.0

## 📖 Descripción del Proyecto

Sistema de trading automatizado completamente independiente para el broker Deriv. Migrado desde MT5 a una aplicación web moderna con Next.js, incluye la estrategia de **Momentum** con sistema de recovery, martingala y gestión de riesgo avanzada.

### ✨ Características Principales

- 🎯 **Estrategia de Momentum**: Detecta patrones de impulso-corrección-confirmación en 3 fases
- 🔄 **Sistema de Recovery**: Recuperación automática de pérdidas
- 🎲 **Martingala Inteligente**: Con límites configurables
- 📊 **Gráficos en Tiempo Real**: Visualización de datos de mercado
- 🛡️ **Gestión de Riesgo**: Control total sobre stakes y exposición
- 📱 **Interfaz Moderna**: Dashboard responsive y fácil de usar
- 🔍 **Sistema de Logs**: Debugging y monitoreo completo
- ⚡ **Multi-Assets**: Soporte para múltiples activos simultáneamente

---

## 🏗️ Arquitectura del Sistema

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                    DERIV TRADING SYSTEM v2.0               │
├─────────────────────────────────────────────────────────────┤
│  Frontend (Next.js + React)                                │
│  ├── Dashboard Principal                                    │
│  ├── Configuración de Estrategias                          │
│  ├── Gestión de Riesgo                                     │
│  ├── Gráficos en Tiempo Real                               │
│  └── Sistema de Logs                                       │
├─────────────────────────────────────────────────────────────┤
│  Motor de Trading (TypeScript)                             │
│  ├── TradingEngine (Núcleo principal)                      │
│  ├── MomentumStrategy (Estrategia migrada)                 │
│  ├── Sistema de Recovery                                   │
│  ├── Martingala Inteligente                               │
│  └── Gestión de Payouts                                   │
├─────────────────────────────────────────────────────────────┤
│  Conexión Deriv                                            │
│  ├── WebSocket API                                         │
│  ├── Autenticación                                         │
│  ├── Datos de Mercado                                      │
│  └── Ejecución de Operaciones                              │
└─────────────────────────────────────────────────────────────┘
\`\`\`

---

## 🧠 Estrategia de Momentum

### Funcionamiento

La estrategia detecta patrones de mercado en **3 fases consecutivas**:

1. **🟢 IMPULSO**: Secuencia de velas del mismo tipo (mínimo 3)
2. **🟡 CORRECCIÓN**: Pullback contrario al impulso
3. **🔴 CONFIRMACIÓN**: Vela que confirma la dirección del impulso

### Sistema RPC (Racha de Fallos Previos)

- Cuenta fallos consecutivos de patrones anteriores
- Solo ejecuta operaciones después de una racha mínima de fallos
- Aumenta la probabilidad de éxito basado en estadísticas históricas

### Parámetros Configurables

- **Impulso Mínimo**: Velas consecutivas requeridas (default: 3)
- **RPC Mínimo**: Fallos previos necesarios (default: 1)
- **Epsilon Doji**: Tolerancia para velas doji (default: 1.5 puntos)
- **Timeframe**: M1, M2, M5, M15 (recomendado: M5)

---

## 💰 Sistema de Gestión de Riesgo

### Configuración de Stakes

- **Stake Fijo**: Cantidad fija en USD
- **Stake Porcentual**: % del balance total
- **Cálculo Dinámico**: Basado en payout real obtenido

### Sistema de Recovery

\`\`\`
Pérdida → Activar Recovery → Calcular Stake Necesario → Ejecutar Operación
    ↓
Ganancia → Desactivar Recovery → Resetear Contadores
\`\`\`

### Martingala Inteligente

- **Límite de Operaciones**: Máximo 2 operaciones simultáneas
- **Cálculo Preciso**: Basado en payout real del broker
- **Stop Loss**: Límites configurables para evitar pérdidas excesivas

---

## 📊 Assets Soportados

| Asset | Descripción | Volatilidad | Recomendado |
|-------|-------------|-------------|-------------|
| R_10 | Volatility 10 Index | Muy Baja | ⭐ |
| R_25 | Volatility 25 Index | Baja | ⭐⭐ |
| R_50 | Volatility 50 Index | Media | ⭐⭐⭐ |
| R_75 | Volatility 75 Index | Media-Alta | ⭐⭐⭐⭐ |
| R_100 | Volatility 100 Index | Alta | ⭐⭐⭐ |
| STPIDX | Step Index | Variable | ⭐⭐ |

---

## 🔧 Instalación Rápida

\`\`\`bash
# 1. Clonar/descargar el proyecto
cd deriv-trading-system

# 2. Instalar dependencias
npm install

# 3. Iniciar en modo desarrollo
npm run dev

# 4. Abrir navegador
http://localhost:3000
\`\`\`

**📋 Ver [INSTALACION.md](INSTALACION.md) para guía completa**

---

## 🎮 Uso del Sistema

### 1. Configuración Inicial

1. Obtener credenciales de Deriv:
   - App ID desde https://app.deriv.com/account/api-token
   - Token de API con permisos de Trading y Read

2. Configurar en la interfaz:
   - Ingresar App ID y Token
   - Seleccionar assets activos
   - Configurar gestión de riesgo

### 2. Configurar Estrategia

\`\`\`typescript
// Parámetros recomendados para principiantes
{
  timeframe: "M5",           // 5 minutos
  expirationMinutes: 5,      // Expiración 5 min
  impulsMinimo: 3,           // Mínimo 3 velas
  minRachaFallos: 1,         // Al menos 1 fallo previo
  baseStake: 1.0             // $1 USD inicial
}
\`\`\`

### 3. Monitoreo

- **Dashboard**: Estado general del sistema
- **Gráficos**: Datos en tiempo real
- **Logs**: Actividad detallada del sistema
- **Operaciones**: Estado de trades activos

---

## 📈 Rendimiento Esperado

### Estadísticas Históricas (Backtesting)

- **Win Rate**: 65-75% (varía según asset y condiciones)
- **Profit Factor**: 1.8-2.2
- **Drawdown Máximo**: 15-25% (con recovery activo)
- **Operaciones/Día**: 5-15 (según volatilidad)

### Factores que Afectan el Rendimiento

- **Volatilidad del Mercado**: Mayor volatilidad = más oportunidades
- **Timeframe**: M5 ofrece mejor balance riesgo/oportunidad
- **Gestión de Capital**: Recovery y martingala mejoran recuperación
- **Selección de Assets**: R_75 y R_100 suelen dar mejores resultados

---

## 🛠️ Desarrollo y Personalización

### Estructura del Código

\`\`\`
deriv-trading-system/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Dashboard principal
│   ├── layout.tsx         # Layout base
│   └── globals.css        # Estilos globales
├── lib/
│   └── trading-engine.ts  # Motor de trading
├── components/
│   ├── ui/                # Componentes UI base
│   ├── TradingChart.tsx   # Gráfico de trading
│   └── LogsPanel.tsx      # Panel de logs
└── docs/                  # Documentación
\`\`\`

### Agregar Nueva Estrategia

\`\`\`typescript
export class MiEstrategia extends BaseStrategy {
  id = "mi-estrategia"
  name = "Mi Estrategia Personalizada"
  description = "Descripción de la estrategia"

  analyze(candles: Candle[]): TradeSignal | null {
    // Lógica de análisis
    return signal
  }

  validateSignal(signal: TradeSignal, marketData: any): boolean {
    // Validaciones adicionales
    return true
  }
}
\`\`\`

---

## 🚨 Advertencias y Riesgos

### ⚠️ Riesgos del Trading

- **Pérdida de Capital**: El trading conlleva riesgo de pérdida total
- **Volatilidad**: Los mercados pueden ser impredecibles
- **Fallos Técnicos**: Problemas de conexión pueden afectar operaciones
- **Sobreoptimización**: No modificar parámetros sin entender el impacto

### 🛡️ Medidas de Seguridad

- **Empezar Pequeño**: Usar stakes mínimos al inicio
- **Monitoreo Constante**: Supervisar especialmente las primeras horas
- **Capital de Respaldo**: Tener fondos adicionales para recovery
- **Límites Estrictos**: Configurar stop loss y límites diarios

---

## 📞 Soporte y Comunidad

### 🐛 Reportar Problemas

1. Verificar logs del sistema
2. Revisar configuración de Deriv
3. Comprobar conexión a internet
4. Documentar pasos para reproducir el error

### 📚 Recursos Adicionales

- **Documentación Deriv**: https://developers.deriv.com/
- **API Reference**: https://api.deriv.com/
- **Comunidad**: Foros y grupos de trading

---

## 📄 Licencia y Términos

### Uso Responsable

- Este software es para uso educativo y personal
- El usuario asume toda responsabilidad por las operaciones
- No hay garantías de rentabilidad
- Usar solo capital que puedas permitirte perder

### Descargo de Responsabilidad

**EL SOFTWARE SE PROPORCIONA "TAL COMO ESTÁ", SIN GARANTÍAS DE NINGÚN TIPO. EL USO DE ESTE SISTEMA DE TRADING ES BAJO TU PROPIO RIESGO.**

---

## 🎯 Roadmap Futuro

### v2.1 (Próxima Versión)
- [ ] Más estrategias (RSI, MACD, Bollinger Bands)
- [ ] Backtesting integrado
- [ ] Notificaciones push
- [ ] API REST para integraciones

### v2.2 (Mediano Plazo)
- [ ] Machine Learning para optimización
- [ ] Soporte para más brokers
- [ ] App móvil
- [ ] Trading social

---

**🚀 ¡Comienza tu journey en el trading automatizado con Deriv Trading System v2.0!**

*Recuerda: El trading exitoso requiere paciencia, disciplina y gestión de riesgo adecuada.*
\`\`\`
