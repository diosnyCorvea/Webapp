# ⚡ Instalación Rápida - Deriv Trading System v2.0
## Para Usuarios con Conocimientos Básicos (CON SOLUCIONES A ERRORES)

---

## 🎯 Resumen Rápido

Este sistema de trading automatizado opera en Deriv usando la estrategia de Momentum. Necesitarás un VPS, Node.js y credenciales de Deriv.

**Tiempo estimado**: 20-30 minutos

---

## 📋 Requisitos Previos

- VPS con Windows 10+ o Ubuntu 20.04+
- 4GB RAM mínimo
- Cuenta en Deriv.com
- Conexión a internet estable

---

## 🚀 Instalación en 5 Pasos

### PASO 1: Instalar Node.js

#### Windows:
1. Descarga Node.js 18+ desde: https://nodejs.org/
2. Ejecuta el instalador y sigue el asistente
3. Verifica en CMD (Símbolo del Sistema):
   \`\`\`bash
   node --version
   npm --version
   \`\`\`

#### Linux (Ubuntu):
1. Abre tu terminal en el VPS.
2. **Actualizar sistema**:
   \`\`\`bash
   sudo apt update && sudo apt upgrade -y
   \`\`\`
3. **Instalar Node.js 18**:
   \`\`\`bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   \`\`\`
4. **Verificar instalación**:
   \`\`\`bash
   node --version
   npm --version
   \`\`\`

### PASO 2: Preparar el Proyecto

#### Windows:
1. **Crear directorio**:
   - Abre el Explorador de Archivos en tu VPS.
   - Ve a `C:\`.
   - Crea una nueva carpeta llamada `TradingSystem`.
   - Entra en esa carpeta: `C:\TradingSystem`.
2. **Copiar archivos del sistema aquí**:
   - En tu computadora personal, busca la carpeta `deriv-trading-system` que te proporcioné.
   - Cópiala y pégala dentro de `C:\TradingSystem` en tu VPS.
   - Deberías tener `C:\TradingSystem\deriv-trading-system`.

#### Linux:
1. **Crear directorio**:
   - En tu terminal de VPS:
   \`\`\`bash
   mkdir ~/TradingSystem
   cd ~/TradingSystem
   \`\`\`
2. **Subir archivos usando SCP** (desde tu computadora personal):
   - Abre una terminal en tu computadora personal.
   - Navega a la carpeta donde tienes `deriv-trading-system`.
   - Ejecuta el siguiente comando (reemplaza `usuario` y `IP_VPS`):
   \`\`\`bash
   scp -r deriv-trading-system usuario@IP_VPS:~/TradingSystem/
   \`\`\`
   - Ejemplo: `scp -r deriv-trading-system root@192.168.1.100:~/TradingSystem/`
   - Si usas WinSCP (en Windows), arrastra la carpeta `deriv-trading-system` al directorio `~/TradingSystem` en tu VPS.

### PASO 3: Instalar Dependencias (CON SOLUCIÓN A ERRORES)

#### Windows:
1. **Navegar al proyecto**:
   - Abre el Símbolo del Sistema (CMD) en tu VPS.
   - Escribe:
   \`\`\`bash
   cd C:\TradingSystem\deriv-trading-system
   \`\`\`

2. **🚨 SOLUCIÓN A ERRORES DE DEPENDENCIAS**:
   Si tienes errores como "ERESOLVE unable to resolve dependency tree", usa estos comandos en orden:

   **Opción 1 - Limpiar cache y forzar instalación**:
   \`\`\`bash
   npm cache clean --force
   npm install --legacy-peer-deps
   \`\`\`

   **Opción 2 - Si la Opción 1 no funciona**:
   \`\`\`bash
   npm cache clean --force
   npm install --force
   \`\`\`

   **Opción 3 - Si sigues teniendo problemas**:
   \`\`\`bash
   rmdir /s node_modules
   del package-lock.json
   npm cache clean --force
   npm install --legacy-peer-deps
   \`\`\`

3. **Comando adicional para Windows**:
   \`\`\`bash
   npm run install-windows
   \`\`\`
   - Si este comando da error, no te preocupes, es opcional.

#### Linux:
1. **Navegar al proyecto**:
   - En tu terminal de VPS:
   \`\`\`bash
   cd ~/TradingSystem/deriv-trading-system
   \`\`\`

2. **🚨 SOLUCIÓN A ERRORES DE DEPENDENCIAS**:
   Si tienes errores como "ERESOLVE unable to resolve dependency tree", usa estos comandos en orden:

   **Opción 1 - Limpiar cache y forzar instalación**:
   \`\`\`bash
   npm cache clean --force
   npm install --legacy-peer-deps
   \`\`\`

   **Opción 2 - Si la Opción 1 no funciona**:
   \`\`\`bash
   npm cache clean --force
   npm install --force
   \`\`\`

   **Opción 3 - Si sigues teniendo problemas**:
   \`\`\`bash
   rm -rf node_modules
   rm package-lock.json
   npm cache clean --force
   npm install --legacy-peer-deps
   \`\`\`

3. **Comando adicional para Linux**:
   \`\`\`bash
   npm run install-linux
   \`\`\`
   - Si este comando da error, no te preocupes, es opcional.

### PASO 4: Configurar Deriv API

1. **Ir a Deriv**: Abre tu navegador (en tu computadora personal o VPS) y ve a:
   https://app.deriv.com/account/api-token
2. **Crear Token**:
   - Inicia sesión en tu cuenta de Deriv.
   - Busca la sección "Tokens de API".
   - Haz clic en "Crear un nuevo token".
   - Nombre: `TradingSystemV2` (o el que quieras).
   - Permisos: **MUY IMPORTANTE** marcar solo ✅ `Read` y ✅ `Trade`.
   - Haz clic en "Crear".
   - **Copia el token generado y guárdalo en un bloc de notas, solo lo verás una vez.**
3. **Crear App** (si no tienes una registrada):
   - En la misma página, busca "Aplicaciones Registradas".
   - Haz clic en "Registrar una nueva aplicación".
   - Nombre: `TradingSystemV2`.
   - URL de Redirección: `http://localhost:3000`.
   - Permisos: Marcar ✅ `Read` y ✅ `Trade`.
   - Haz clic en "Registrar".
   - **Copia el App ID (será un número) y guárdalo también.**

### PASO 5: Iniciar y Configurar el Sistema Web

#### Iniciar el Sistema en tu VPS:
1. **Abre el Símbolo del Sistema (Windows) o Terminal (Linux)** en la carpeta `deriv-trading-system` (como en el Paso 3).
2. **Ejecuta el comando para iniciar la aplicación**:
   \`\`\`bash
   npm run dev
   \`\`\`
   - Verás mucho texto. Espera hasta que veas un mensaje similar a: `ready - started server on 0.0.0.0:3000, url: http://localhost:3000`. Esto significa que el sistema está funcionando.

#### Acceder a la Interfaz Web desde tu Computadora Personal:
1. Abre tu navegador web (Chrome, Firefox, etc.).
2. En la barra de direcciones, escribe la **dirección IP de tu VPS** seguida de `:3000`.
   - Ejemplo: `http://TU_DIRECCION_IP_DEL_VPS:3000`
3. Presiona Enter. Deberías ver el "Deriv Trading System v2.0".

#### Configuración Básica en la Interfaz Web:
1. **Ir a pestaña "Configuración"**:
   - En la interfaz web, haz clic en la pestaña "Configuración".
2. **Configurar Deriv**:
   - En "App ID", pega el App ID que copiaste.
   - En "API Token", pega el API Token que copiaste.
3. **Configurar Gestión de Riesgo**:
   - **Stake Base (USD)**: Pon `1.00` (para empezar con $1 por operación).
   - **Usar % del Balance**: Déjalo **desactivado**.
   - **Martingala Habilitada**: Puedes dejarla **activada**.
   - **Multi-operaciones**: Déjala **desactivada** (para que no abra varias operaciones a la vez).
4. **Seleccionar Assets Activos**:
   - Marca las casillas de los activos en los que quieres operar. Te recomiendo empezar con:
     - ✅ Volatility 50 Index (R_50)
     - ✅ Volatility 75 Index (R_75)
     - ✅ Volatility 100 Index (R_100)
5. **Configurar Estrategia** (pestaña "Estrategias"):
   - Haz clic en la pestaña "Estrategias".
   - Asegúrate de que "Estrategia de Momentum" esté **Habilitada** (el interruptor debe estar en azul).
   - **Timeframe**: Selecciona `5 Minutos`.
   - **Expiración (minutos)**: Selecciona `5 Minutos`.
   - Los demás parámetros déjalos por defecto.
6. **Iniciar el Trading** (pestaña "Dashboard"):
   - Vuelve a la pestaña "Dashboard".
   - Haz clic en el botón verde "INICIAR".
   - El estado del sistema debería cambiar a "ACTIVO" (en verde).

---

## 🔧 Solución de Problemas de Instalación

### 🚨 Error: "ERESOLVE unable to resolve dependency tree"

**Causa**: Conflictos entre versiones de dependencias de React y otros paquetes.

**Solución Inmediata**:
\`\`\`bash
# Limpiar todo y reinstalar
npm cache clean --force
npm install --legacy-peer-deps
\`\`\`

**Si sigue fallando**:
\`\`\`bash
# Windows
rmdir /s node_modules
del package-lock.json
npm cache clean --force
npm install --force

# Linux
rm -rf node_modules
rm package-lock.json
npm cache clean --force
npm install --force
\`\`\`

### 🚨 Error: "peer dep missing" o "WARN peer dep"

**Solución**: Estos son warnings, no errores críticos. El sistema funcionará. Si quieres eliminarlos:
\`\`\`bash
npm install --legacy-peer-deps
\`\`\`

### 🚨 Error: "gyp ERR!" o "node-gyp"

**Causa**: Problemas con compilación de módulos nativos.

**Solución Windows**:
1. Instala Visual Studio Build Tools desde: https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2022
2. Luego ejecuta:
\`\`\`bash
npm install --legacy-peer-deps
\`\`\`

**Solución Linux**:
\`\`\`bash
sudo apt-get install build-essential
npm install --legacy-peer-deps
\`\`\`

### 🚨 Error: "EACCES: permission denied"

**Solución Linux**:
\`\`\`bash
sudo chown -R $(whoami) ~/.npm
npm install --legacy-peer-deps
\`\`\`

**Solución Windows**: Ejecuta CMD como Administrador.

---

## 📊 Monitoreo Básico

Una vez iniciado, el sistema operará automáticamente. Puedes monitorearlo desde estas pestañas:

1.  **Dashboard**: Muestra un resumen del estado del sistema, operaciones activas y métricas.
2.  **Gráfico**: En la pestaña "Gráfico", selecciona un activo (ej. R_75). Verás el precio en tiempo real y, si la estrategia detecta una señal, aparecerá un punto verde (compra) o rojo (venta) en el gráfico.
3.  **Logs**: **Esta es la pestaña más importante.** Aquí verás todo lo que hace el sistema: cuando se conecta, cuando analiza el mercado, cuando abre una operación y el resultado de cada operación (ganada o perdida). Si hay algún error, también aparecerá aquí.

### Señales de que Funciona Bien:

-   ✅ El estado del sistema en el Dashboard dice "ACTIVO" en verde.
-   ✅ En "Assets Conectados" (Dashboard) ves un número mayor a 0.
-   ✅ En la pestaña "Logs", ves mensajes de "info", "success" y "warning" (los "error" son para revisar).
-   ✅ Si miras el "Gráfico", ocasionalmente aparecen puntos verdes o rojos indicando señales.

---

## ⚠️ Advertencias Importantes

### Antes de Usar Dinero Real:
-   **Probar 1 semana en cuenta DEMO**: Es crucial que el sistema opere en una cuenta demo por al menos una semana para que entiendas cómo funciona y si te sientes cómodo con sus resultados.
-   **Win rate > 60% consistente**: Si el porcentaje de operaciones ganadas es consistentemente bajo en demo, no uses dinero real.
-   **Entender completamente el sistema**: Asegúrate de comprender los riesgos y cómo la estrategia toma decisiones.

### Límites de Seguridad:
-   **Stake máximo**: Nunca uses más del 2% de tu balance por operación.
-   **Pérdida diaria máxima**: Define un límite de pérdida diaria (ej. 10% de tu balance) y detén el sistema si lo alcanzas.
-   **Monitoreo**: Revisa los logs cada 2-3 horas, especialmente al principio.

### Señales de Alerta:
-   🚨 **Muchos errores rojos en logs**: Si ves muchos mensajes de "error", detén el sistema y revisa la configuración o busca ayuda.
-   🚨 **Win rate < 50% por más de 2 días**: Si el sistema está perdiendo más de lo que gana consistentemente, deténlo.
-   🚨 **Sistema desconectado frecuentemente**: Si el estado cambia a "PAUSADO" o ves errores de conexión, hay un problema.

---

## 🔧 Solución de Problemas de Funcionamiento

### Problema: "No puedo acceder a la interfaz web"
-   **Solución**:
    -   En tu VPS, verifica que el sistema esté corriendo (debe mostrar `ready - started server on 0.0.0.0:3000`). Si no, reinícialo con `npm run dev`.
    -   Asegúrate de escribir la IP correcta de tu VPS y el puerto `:3000`.
    -   Verifica que el firewall de tu VPS no esté bloqueando el puerto 3000.

### Problema: "Error de conexión con Deriv"
-   **Solución**:
    -   Revisa tu App ID y API Token en la pestaña "Configuración" de la interfaz web. Asegúrate de que sean correctos y no tengan espacios extra.
    -   Confirma que el API Token tenga los permisos `Read` y `Trade` en Deriv.
    -   Revisa la pestaña "Logs" para ver el mensaje de error específico de Deriv.

### Problema: "El sistema no encuentra señales"
-   **Esto es NORMAL al principio**: La estrategia de Momentum es selectiva y puede tardar entre 30 y 60 minutos en encontrar la primera señal, dependiendo de las condiciones del mercado.
-   **Solución**:
    -   Verifica que tengas activos seleccionados en la pestaña "Configuración".
    -   Asegúrate de que la "Estrategia de Momentum" esté "Habilitada" en la pestaña "Estrategias".

### Problema: "Muchas operaciones perdedoras seguidas"
-   **Solución**:
    -   Esto puede pasar, es parte del trading. El sistema de recovery debería activarse automáticamente para intentar recuperar las pérdidas.
    -   **MUY IMPORTANTE**: Asegúrate de que estás operando en una cuenta DEMO, no en una cuenta real.
    -   Si las pérdidas son excesivas (ej. más del 20% de tu balance), considera detener el sistema y revisar tu configuración o los parámetros de la estrategia.

---

## 🎯 Configuración Recomendada para Principiantes

Para empezar, te sugiero esta configuración:

\`\`\`json
{
  "stake": 1.00,                 // $1 USD por operación
  "assets": ["R_50", "R_75", "R_100"], // Volatility 50, 75, 100 Index
  "timeframe": "M5",             // Velas de 5 minutos
  "expiration": 5,               // Operaciones de 5 minutos
  "martingale": true,            // Martingala activada
  "multiOperations": false,      // No abrir varias operaciones a la vez
  "momentum": {
    "impulsMinimo": 3,           // Mínimo 3 velas para impulso
    "minRachaFallos": 1          // Esperar al menos 1 fallo previo
  }
}
\`\`\`

---

## 🏆 Checklist de Instalación Exitosa

Antes de considerar que la instalación está completa y exitosa, verifica todos estos puntos:

-   [ ] Node.js instalado y verificado en tu VPS.
-   [ ] Los archivos del sistema `deriv-trading-system` copiados correctamente a tu VPS.
-   [ ] El comando `npm install --legacy-peer-deps` completado sin errores críticos (warnings están bien).
-   [ ] Tus credenciales de Deriv (App ID y API Token) configuradas correctamente en la interfaz web.
-   [ ] El sistema iniciado con `npm run dev` y accesible en tu navegador (`http://IP_DE_TU_VPS:3000`).
-   [ ] El estado del sistema en el Dashboard dice "ACTIVO".
-   [ ] Los logs muestran mensajes de conexión exitosa con Deriv.
-   [ ] Al menos 1 asset está conectado y mostrando datos en el gráfico.
-   [ ] La configuración básica (stake, assets, timeframe, expiración) está guardada correctamente.
-   [ ] Has visto al menos una señal detectada (puede tardar un poco).

---

## 🆘 Comandos de Emergencia (en la terminal de tu VPS)

### Reinstalar Completamente si Todo Falla:
\`\`\`bash
# Windows
cd C:\TradingSystem\deriv-trading-system
rmdir /s node_modules
del package-lock.json
npm cache clean --force
npm install --legacy-peer-deps

# Linux
cd ~/TradingSystem/deriv-trading-system
rm -rf node_modules
rm package-lock.json
npm cache clean --force
npm install --legacy-peer-deps
\`\`\`

### Reiniciar el Sistema:
1.  Presiona `Ctrl + C` en la terminal donde está corriendo `npm run dev` para detenerlo.
2.  Luego, vuelve a ejecutar:
    \`\`\`bash
    npm run dev
    \`\`\`

### Ver Logs en Tiempo Real:
-   La forma más fácil es ir a la pestaña "Logs" en la interfaz web.
-   También puedes verlos en la terminal donde corre `npm run dev`.

### Resetear el Sistema de Recovery:
-   Si el sistema de recovery está activo (lo verás en el Dashboard), puedes hacer clic en el botón "RESET RECOVERY" en la interfaz web.

### Backup de Configuración:
-   Anota todos los valores que configuraste en la pestaña "Configuración" y "Estrategias".
-   Puedes exportar los logs desde la interfaz web para tener un registro.

---

**🎉 ¡Sistema Listo!**

Con esta guía actualizada y las soluciones a errores, tu sistema debería instalarse correctamente. Recuerda siempre:
-   **Los warnings (WARN) no son errores críticos, el sistema funcionará.**
-   **Usa `--legacy-peer-deps` si tienes problemas de dependencias.**
-   **Empezar siempre en cuenta DEMO.**
-   **Monitorear constantemente las primeras 24 horas.**

*¡Que tengas trading exitoso y ganancias consistentes!*
