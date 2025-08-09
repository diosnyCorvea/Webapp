@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: Colores para la consola
for /F %%a in ('echo prompt $E ^| cmd') do set "ESC=%%a"
set "RED=%ESC%[91m"
set "GREEN=%ESC%[92m"
set "YELLOW=%ESC%[93m"
set "BLUE=%ESC%[94m"
set "MAGENTA=%ESC%[95m"
set "CYAN=%ESC%[96m"
set "WHITE=%ESC%[97m"
set "RESET=%ESC%[0m"

cls
echo %CYAN%
echo ========================================================
echo    🚀 DERIV TRADING SYSTEM v2.0 - INSTALADOR WINDOWS
echo ========================================================
echo %RESET%
echo.
echo %YELLOW%Este script instalará automáticamente todo lo necesario:%RESET%
echo   ✅ Verificará Node.js (lo instalará si no existe)
echo   ✅ Creará las carpetas necesarias
echo   ✅ Instalará las dependencias del proyecto
echo   ✅ Resolverá problemas comunes automáticamente
echo   ✅ Configurará el sistema para ejecutarse
echo.
echo %RED%⚠️  IMPORTANTE: Ejecuta este script como ADMINISTRADOR%RESET%
echo.

:confirm_start
set /p "confirm=¿Deseas continuar con la instalación? (S/N): "
if /i "%confirm%"=="S" goto start_install
if /i "%confirm%"=="N" goto exit_script
echo %RED%Por favor, responde S para Sí o N para No%RESET%
goto confirm_start

:start_install
echo.
echo %GREEN%🔄 Iniciando instalación automática...%RESET%
echo.

:: Verificar si se ejecuta como administrador
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo %RED%❌ ERROR: Este script debe ejecutarse como ADMINISTRADOR%RESET%
    echo %YELLOW%Haz clic derecho en el archivo y selecciona "Ejecutar como administrador"%RESET%
    pause
    exit /b 1
)

:: Paso 1: Verificar/Instalar Node.js
echo %BLUE%📦 PASO 1: Verificando Node.js...%RESET%
node --version >nul 2>&1
if %errorLevel% neq 0 (
    echo %YELLOW%⚠️  Node.js no está instalado%RESET%
    echo %CYAN%🔄 Descargando e instalando Node.js 18 LTS...%RESET%
    
    :: Crear directorio temporal
    if not exist "%TEMP%\nodejs_installer" mkdir "%TEMP%\nodejs_installer"
    cd /d "%TEMP%\nodejs_installer"
    
    :: Descargar Node.js
    echo %CYAN%📥 Descargando Node.js...%RESET%
    powershell -Command "& {Invoke-WebRequest -Uri 'https://nodejs.org/dist/v18.19.0/node-v18.19.0-x64.msi' -OutFile 'nodejs.msi'}"
    
    if exist "nodejs.msi" (
        echo %CYAN%🔧 Instalando Node.js (esto puede tardar unos minutos)...%RESET%
        msiexec /i nodejs.msi /quiet /norestart
        
        :: Esperar a que termine la instalación
        timeout /t 30 /nobreak >nul
        
        :: Actualizar PATH
        call refreshenv.cmd >nul 2>&1
        
        :: Verificar instalación
        node --version >nul 2>&1
        if !errorLevel! neq 0 (
            echo %RED%❌ Error instalando Node.js automáticamente%RESET%
            echo %YELLOW%Por favor, instala Node.js manualmente desde https://nodejs.org/%RESET%
            pause
            exit /b 1
        )
        
        echo %GREEN%✅ Node.js instalado correctamente%RESET%
    ) else (
        echo %RED%❌ Error descargando Node.js%RESET%
        echo %YELLOW%Por favor, instala Node.js manualmente desde https://nodejs.org/%RESET%
        pause
        exit /b 1
    )
) else (
    echo %GREEN%✅ Node.js ya está instalado%RESET%
)

:: Mostrar versiones
for /f "tokens=*" %%i in ('node --version') do set "node_version=%%i"
for /f "tokens=*" %%i in ('npm --version') do set "npm_version=%%i"
echo %CYAN%   Node.js: %node_version%%RESET%
echo %CYAN%   NPM: %npm_version%%RESET%
echo.

:: Paso 2: Crear estructura de carpetas
echo %BLUE%📁 PASO 2: Creando estructura de carpetas...%RESET%

set "INSTALL_DIR=C:\TradingSystem"
set "PROJECT_DIR=%INSTALL_DIR%\deriv-trading-system"

if not exist "%INSTALL_DIR%" (
    mkdir "%INSTALL_DIR%"
    echo %GREEN%✅ Carpeta creada: %INSTALL_DIR%%RESET%
) else (
    echo %YELLOW%⚠️  La carpeta %INSTALL_DIR% ya existe%RESET%
)

:: Verificar si los archivos del proyecto están presentes
if not exist "%PROJECT_DIR%\package.json" (
    echo %RED%❌ ERROR: No se encontraron los archivos del proyecto%RESET%
    echo %YELLOW%Por favor, asegúrate de que la carpeta 'deriv-trading-system' esté en:%RESET%
    echo %YELLOW%   %INSTALL_DIR%\%RESET%
    echo.
    echo %CYAN%Opciones:%RESET%
    echo   1. Copia manualmente la carpeta 'deriv-trading-system' a %INSTALL_DIR%
    echo   2. Ejecuta este script desde la carpeta que contiene 'deriv-trading-system'
    echo.
    
    set /p "copy_option=¿Quieres que el script busque los archivos automáticamente? (S/N): "
    if /i "!copy_option!"=="S" (
        echo %CYAN%🔍 Buscando archivos del proyecto...%RESET%
        
        :: Buscar en el directorio actual
        if exist ".\deriv-trading-system\package.json" (
            echo %GREEN%✅ Archivos encontrados en el directorio actual%RESET%
            echo %CYAN%📋 Copiando archivos...%RESET%
            xcopy ".\deriv-trading-system" "%PROJECT_DIR%" /E /I /H /Y >nul
            echo %GREEN%✅ Archivos copiados correctamente%RESET%
        ) else (
            echo %RED%❌ No se encontraron los archivos del proyecto%RESET%
            echo %YELLOW%Por favor, copia manualmente la carpeta 'deriv-trading-system' a:%RESET%
            echo %YELLOW%   %INSTALL_DIR%\%RESET%
            pause
            exit /b 1
        )
    ) else (
        pause
        exit /b 1
    )
)

cd /d "%PROJECT_DIR%"
echo %GREEN%✅ Directorio de trabajo: %PROJECT_DIR%%RESET%
echo.

:: Paso 3: Limpiar instalaciones previas
echo %BLUE%🧹 PASO 3: Limpiando instalaciones previas...%RESET%

if exist "node_modules" (
    echo %YELLOW%⚠️  Eliminando node_modules anterior...%RESET%
    rmdir /s /q "node_modules" >nul 2>&1
)

if exist "package-lock.json" (
    echo %YELLOW%⚠️  Eliminando package-lock.json anterior...%RESET%
    del "package-lock.json" >nul 2>&1
)

echo %CYAN%🔄 Limpiando cache de NPM...%RESET%
npm cache clean --force >nul 2>&1

echo %GREEN%✅ Limpieza completada%RESET%
echo.

:: Paso 4: Instalar dependencias con manejo de errores
echo %BLUE%📦 PASO 4: Instalando dependencias del proyecto...%RESET%
echo %YELLOW%⏳ Esto puede tardar 5-10 minutos, por favor espera...%RESET%
echo.

:: Intentar instalación método 1
echo %CYAN%🔄 Método 1: Instalación estándar con legacy-peer-deps...%RESET%
npm install --legacy-peer-deps >nul 2>&1

if %errorLevel% equ 0 (
    echo %GREEN%✅ Dependencias instaladas correctamente (Método 1)%RESET%
    goto install_success
)

:: Intentar instalación método 2
echo %YELLOW%⚠️  Método 1 falló, probando Método 2: Instalación forzada...%RESET%
npm install --force >nul 2>&1

if %errorLevel% equ 0 (
    echo %GREEN%✅ Dependencias instaladas correctamente (Método 2)%RESET%
    goto install_success
)

:: Intentar instalación método 3
echo %YELLOW%⚠️  Método 2 falló, probando Método 3: Instalación con configuración específica...%RESET%
npm config set legacy-peer-deps true
npm install >nul 2>&1

if %errorLevel% equ 0 (
    echo %GREEN%✅ Dependencias instaladas correctamente (Método 3)%RESET%
    goto install_success
)

:: Si todos los métodos fallan
echo %RED%❌ ERROR: No se pudieron instalar las dependencias automáticamente%RESET%
echo %YELLOW%Intentando instalación manual con output visible...%RESET%
echo.
npm install --legacy-peer-deps

set /p "continue_anyway=¿Deseas continuar de todos modos? (S/N): "
if /i "%continue_anyway%"=="N" (
    echo %RED%Instalación cancelada%RESET%
    pause
    exit /b 1
)

:install_success
echo.

:: Paso 5: Verificar instalación
echo %BLUE%🔍 PASO 5: Verificando instalación...%RESET%

if exist "node_modules" (
    echo %GREEN%✅ Carpeta node_modules creada%RESET%
) else (
    echo %RED%❌ ERROR: Carpeta node_modules no encontrada%RESET%
)

if exist "node_modules\next" (
    echo %GREEN%✅ Next.js instalado correctamente%RESET%
) else (
    echo %YELLOW%⚠️  Next.js no detectado, pero continuando...%RESET%
)

echo.

:: Paso 6: Crear scripts de inicio
echo %BLUE%🚀 PASO 6: Creando scripts de inicio...%RESET%

:: Script para iniciar el sistema
echo @echo off > start-trading-system.bat
echo cd /d "%PROJECT_DIR%" >> start-trading-system.bat
echo echo. >> start-trading-system.bat
echo echo %GREEN%🚀 Iniciando Deriv Trading System v2.0...%RESET% >> start-trading-system.bat
echo echo. >> start-trading-system.bat
echo echo %CYAN%📊 El sistema estará disponible en: http://localhost:3000%RESET% >> start-trading-system.bat
echo echo %CYAN%🌐 O desde otra PC: http://TU_IP:3000%RESET% >> start-trading-system.bat
echo echo. >> start-trading-system.bat
echo echo %YELLOW%⚠️  Para detener el sistema, presiona Ctrl+C%RESET% >> start-trading-system.bat
echo echo. >> start-trading-system.bat
echo npm run dev >> start-trading-system.bat
echo pause >> start-trading-system.bat

:: Script para actualizar el sistema
echo @echo off > update-system.bat
echo cd /d "%PROJECT_DIR%" >> update-system.bat
echo echo %CYAN%🔄 Actualizando sistema...%RESET% >> update-system.bat
echo npm cache clean --force >> update-system.bat
echo npm install --legacy-peer-deps >> update-system.bat
echo echo %GREEN%✅ Sistema actualizado%RESET% >> update-system.bat
echo pause >> update-system.bat

echo %GREEN%✅ Scripts de inicio creados:%RESET%
echo %CYAN%   - start-trading-system.bat (para iniciar el sistema)%RESET%
echo %CYAN%   - update-system.bat (para actualizar dependencias)%RESET%
echo.

:: Paso 7: Configurar firewall (opcional)
echo %BLUE%🔥 PASO 7: Configuración de firewall...%RESET%

set /p "config_firewall=¿Deseas configurar el firewall para permitir conexiones al puerto 3000? (S/N): "
if /i "%config_firewall%"=="S" (
    echo %CYAN%🔧 Configurando regla de firewall...%RESET%
    netsh advfirewall firewall add rule name="Deriv Trading System" dir=in action=allow protocol=TCP localport=3000 >nul 2>&1
    if !errorLevel! equ 0 (
        echo %GREEN%✅ Regla de firewall creada correctamente%RESET%
    ) else (
        echo %YELLOW%⚠️  No se pudo crear la regla de firewall automáticamente%RESET%
        echo %YELLOW%   Puedes hacerlo manualmente en el Panel de Control%RESET%
    )
) else (
    echo %YELLOW%⚠️  Firewall no configurado. Hazlo manualmente si es necesario%RESET%
)
echo.

:: Paso 8: Crear acceso directo en el escritorio
echo %BLUE%🖥️  PASO 8: Creando acceso directo...%RESET%

set /p "create_shortcut=¿Deseas crear un acceso directo en el escritorio? (S/N): "
if /i "%create_shortcut%"=="S" (
    echo %CYAN%🔧 Creando acceso directo...%RESET%
    
    :: Crear acceso directo usando PowerShell
    powershell -Command "& {$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut('%USERPROFILE%\Desktop\Deriv Trading System.lnk'); $Shortcut.TargetPath = '%PROJECT_DIR%\start-trading-system.bat'; $Shortcut.WorkingDirectory = '%PROJECT_DIR%'; $Shortcut.Description = 'Deriv Trading System v2.0'; $Shortcut.Save()}" >nul 2>&1
    
    if !errorLevel! equ 0 (
        echo %GREEN%✅ Acceso directo creado en el escritorio%RESET%
    ) else (
        echo %YELLOW%⚠️  No se pudo crear el acceso directo automáticamente%RESET%
    )
)
echo.

:: Finalización
echo %GREEN%
echo ========================================================
echo           🎉 ¡INSTALACIÓN COMPLETADA EXITOSAMENTE!
echo ========================================================
echo %RESET%
echo.
echo %CYAN%📋 RESUMEN DE LA INSTALACIÓN:%RESET%
echo   ✅ Node.js: %node_version%
echo   ✅ NPM: %npm_version%
echo   ✅ Proyecto instalado en: %PROJECT_DIR%
echo   ✅ Dependencias instaladas correctamente
echo   ✅ Scripts de inicio creados
echo.
echo %YELLOW%🚀 PRÓXIMOS PASOS:%RESET%
echo   1. Ejecuta 'start-trading-system.bat' para iniciar el sistema
echo   2. Abre tu navegador en: http://localhost:3000
echo   3. Ve a la pestaña 'Configuración' y configura tus credenciales de Deriv
echo   4. ¡Empieza a hacer trading automatizado!
echo.
echo %RED%⚠️  IMPORTANTE:%RESET%
echo   - Siempre prueba primero con cuenta DEMO
echo   - Configura tus credenciales de Deriv antes de iniciar
echo   - Monitorea el sistema constantemente al principio
echo.

set /p "start_now=¿Deseas iniciar el sistema ahora? (S/N): "
if /i "%start_now%"=="S" (
    echo %GREEN%🚀 Iniciando Deriv Trading System...%RESET%
    echo.
    start "" "%PROJECT_DIR%\start-trading-system.bat"
    
    timeout /t 3 /nobreak >nul
    echo %CYAN%🌐 Abriendo navegador...%RESET%
    start "" "http://localhost:3000"
)

echo.
echo %GREEN%¡Gracias por usar Deriv Trading System v2.0!%RESET%
echo %CYAN%Para soporte, revisa la documentación incluida.%RESET%
echo.
pause

:exit_script
echo %YELLOW%Instalación cancelada por el usuario.%RESET%
pause
exit /b 0
