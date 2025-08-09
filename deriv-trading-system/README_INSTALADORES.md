# 🚀 Instaladores Automáticos - Deriv Trading System v2.0

## 📋 Descripción

Estos instaladores automáticos configuran todo el sistema sin intervención manual, resolviendo problemas comunes automáticamente.

---

## 🖥️ Para Windows

### `install-windows.bat`

**Características:**
- ✅ Detecta e instala Node.js automáticamente
- ✅ Crea estructura de carpetas
- ✅ Resuelve conflictos de dependencias automáticamente
- ✅ Configura firewall de Windows
- ✅ Crea accesos directos en el escritorio
- ✅ Genera scripts de inicio y actualización

**Uso:**
1. **Descargar** el archivo `install-windows.bat`
2. **Clic derecho** → "Ejecutar como administrador"
3. **Seguir** las instrucciones en pantalla
4. **¡Listo!** El sistema estará instalado y funcionando

**Requisitos:**
- Windows 10/11
- Ejecutar como Administrador
- Conexión a internet

---

## 🐧 Para Linux

### `install-linux.sh`

**Características:**
- ✅ Detecta distribución automáticamente (Ubuntu, CentOS, Fedora, Arch)
- ✅ Instala dependencias del sistema
- ✅ Configura Node.js con múltiples métodos de respaldo
- ✅ Resuelve problemas de permisos y dependencias
- ✅ Configura firewall (UFW, firewalld, iptables)
- ✅ Crea servicio systemd opcional
- ✅ Genera scripts de inicio y mantenimiento

**Uso:**
1. **Descargar** el archivo `install-linux.sh`
2. **Dar permisos de ejecución:**
   \`\`\`bash
   chmod +x install-linux.sh
   \`\`\`
3. **Ejecutar:**
   \`\`\`bash
   ./install-linux.sh
   \`\`\`
4. **Seguir** las instrucciones en pantalla
5. **¡Listo!** El sistema estará instalado y funcionando

**Distribuciones Soportadas:**
- Ubuntu 18.04+
- Debian 10+
- CentOS 7+
- Fedora 30+
- Arch Linux
- Y otras distribuciones compatibles

---

## 🔧 Funciones Automáticas

### Resolución de Problemas Comunes:

1. **Conflictos de Dependencias:**
   - Usa `--legacy-peer-deps`
   - Limpia cache automáticamente
   - Prueba múltiples métodos de instalación

2. **Problemas de Permisos:**
   - Configura permisos correctos
   - Maneja instalaciones como root/administrador

3. **Firewall:**
   - Configura reglas automáticamente
   - Soporta múltiples sistemas de firewall

4. **Servicios del Sistema:**
   - Crea servicios para inicio automático
   - Configura reinicio automático en caso de fallos

### Scripts Generados:

**Windows:**
- `start-trading-system.bat` - Iniciar el sistema
- `update-system.bat` - Actualizar dependencias
- Acceso directo en el escritorio

**Linux:**
- `start-trading-system.sh` - Iniciar el sistema
- `update-system.sh` - Actualizar dependencias
- Servicio systemd (opcional)

---

## 🚨 Solución de Problemas

### Si el Instalador Falla:

1. **Verificar Permisos:**
   - Windows: Ejecutar como Administrador
   - Linux: Verificar permisos de usuario

2. **Conexión a Internet:**
   - Verificar conectividad
   - Comprobar proxy/firewall corporativo

3. **Espacio en Disco:**
   - Mínimo 2GB libres requeridos

4. **Reinstalación:**
   - Borrar carpeta `TradingSystem` completamente
   - Ejecutar instalador nuevamente

### Logs de Instalación:

Los instaladores muestran información detallada durante el proceso. Si hay errores:

1. **Anotar** el mensaje de error exacto
2. **Verificar** los requisitos del sistema
3. **Intentar** ejecutar comandos manualmente
4. **Consultar** la documentación técnica

---

## 📊 Después de la Instalación

### Verificar que Todo Funciona:

1. **Iniciar el Sistema:**
   - Windows: Doble clic en `start-trading-system.bat`
   - Linux: `./start-trading-system.sh`

2. **Abrir Navegador:**
   - Ir a: `http://localhost:3000`
   - Debería aparecer la interfaz del sistema

3. **Configurar Credenciales:**
   - Pestaña "Configuración"
   - Ingresar App ID y Token de Deriv

4. **Probar Conexión:**
   - Iniciar el sistema desde el Dashboard
   - Verificar logs para conexión exitosa

### Mantenimiento:

- **Actualizar:** Ejecutar `update-system.bat/.sh`
- **Reiniciar:** Detener con Ctrl+C e iniciar nuevamente
- **Logs:** Revisar pestaña "Logs" en la interfaz web

---

## 🎯 Ventajas de los Instaladores Automáticos

✅ **Sin Conocimientos Técnicos:** Todo se configura automáticamente
✅ **Resolución de Errores:** Maneja problemas comunes sin intervención
✅ **Multiplataforma:** Funciona en Windows y Linux
✅ **Configuración Completa:** Incluye firewall, servicios y scripts
✅ **Fácil Mantenimiento:** Scripts de actualización incluidos
✅ **Detección Inteligente:** Adapta la instalación al sistema

---

**🎉 ¡Con estos instaladores, tendrás tu sistema de trading funcionando en menos de 10 minutos!**
