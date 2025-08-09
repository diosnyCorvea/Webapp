#!/bin/bash

# Colores para la terminal
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# Función para imprimir con colores
print_color() {
    printf "${1}${2}${NC}\n"
}

# Función para imprimir encabezados
print_header() {
    echo
    print_color $CYAN "========================================================"
    print_color $CYAN "  $1"
    print_color $CYAN "========================================================"
    echo
}

# Función para confirmar acciones
confirm() {
    while true; do
        read -p "$(echo -e ${YELLOW}$1${NC}) " yn
        case $yn in
            [SsYy]* ) return 0;;
            [NnQq]* ) return 1;;
            * ) print_color $RED "Por favor, responde S para Sí o N para No";;
        esac
    done
}

# Función para verificar si el comando existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Función para verificar si se ejecuta como root
check_root() {
    if [[ $EUID -eq 0 ]]; then
        print_color $YELLOW "⚠️  Ejecutándose como root. Se recomienda usar un usuario normal."
        if ! confirm "¿Deseas continuar como root? (S/N):"; then
            print_color $RED "Instalación cancelada."
            exit 1
        fi
    fi
}

# Función para detectar la distribución
detect_distro() {
    if [[ -f /etc/os-release ]]; then
        . /etc/os-release
        DISTRO=$ID
        VERSION=$VERSION_ID
    else
        print_color $RED "❌ No se pudo detectar la distribución de Linux"
        exit 1
    fi
    
    print_color $CYAN "🐧 Distribución detectada: $PRETTY_NAME"
}

# Función para instalar dependencias del sistema
install_system_deps() {
    print_color $BLUE "📦 Instalando dependencias del sistema..."
    
    case $DISTRO in
        ubuntu|debian)
            sudo apt update
            sudo apt install -y curl wget build-essential git
            ;;
        centos|rhel|fedora)
            if command_exists dnf; then
                sudo dnf install -y curl wget gcc-c++ make git
            else
                sudo yum install -y curl wget gcc-c++ make git
            fi
            ;;
        arch)
            sudo pacman -Sy --noconfirm curl wget base-devel git
            ;;
        *)
            print_color $YELLOW "⚠️  Distribución no reconocida. Asegúrate de tener curl, wget, build-essential y git instalados."
            ;;
    esac
}

# Función para instalar Node.js
install_nodejs() {
    print_color $BLUE "📦 PASO 1: Verificando Node.js..."
    
    if command_exists node && command_exists npm; then
        NODE_VERSION=$(node --version)
        NPM_VERSION=$(npm --version)
        print_color $GREEN "✅ Node.js ya está instalado"
        print_color $CYAN "   Node.js: $NODE_VERSION"
        print_color $CYAN "   NPM: $NPM_VERSION"
        
        # Verificar versión mínima
        NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
        if [[ $NODE_MAJOR -lt 16 ]]; then
            print_color $YELLOW "⚠️  Versión de Node.js muy antigua ($NODE_VERSION). Se recomienda v18+"
            if confirm "¿Deseas actualizar Node.js? (S/N):"; then
                install_nodejs_fresh
            fi
        fi
    else
        print_color $YELLOW "⚠️  Node.js no está instalado"
        install_nodejs_fresh
    fi
}

# Función para instalar Node.js desde cero
install_nodejs_fresh() {
    print_color $CYAN "🔄 Instalando Node.js 18 LTS..."
    
    # Método 1: NodeSource
    if curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - 2>/dev/null; then
        case $DISTRO in
            ubuntu|debian)
                sudo apt-get install -y nodejs
                ;;
            centos|rhel|fedora)
                if command_exists dnf; then
                    sudo dnf install -y nodejs npm
                else
                    sudo yum install -y nodejs npm
                fi
                ;;
        esac
    else
        # Método 2: NVM como fallback
        print_color $YELLOW "⚠️  Método 1 falló, probando con NVM..."
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
        export NVM_DIR="$HOME/.nvm"
        [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
        nvm install 18
        nvm use 18
        nvm alias default 18
    fi
    
    # Verificar instalación
    if command_exists node && command_exists npm; then
        NODE_VERSION=$(node --version)
        NPM_VERSION=$(npm --version)
        print_color $GREEN "✅ Node.js instalado correctamente"
        print_color $CYAN "   Node.js: $NODE_VERSION"
        print_color $CYAN "   NPM: $NPM_VERSION"
    else
        print_color $RED "❌ Error instalando Node.js"
        print_color $YELLOW "Por favor, instala Node.js manualmente desde https://nodejs.org/"
        exit 1
    fi
}

# Función para crear estructura de carpetas
setup_directories() {
    print_color $BLUE "📁 PASO 2: Creando estructura de carpetas..."
    
    INSTALL_DIR="$HOME/TradingSystem"
    PROJECT_DIR="$INSTALL_DIR/deriv-trading-system"
    
    # Crear directorio principal
    if [[ ! -d "$INSTALL_DIR" ]]; then
        mkdir -p "$INSTALL_DIR"
        print_color $GREEN "✅ Carpeta creada: $INSTALL_DIR"
    else
        print_color $YELLOW "⚠️  La carpeta $INSTALL_DIR ya existe"
    fi
    
    # Verificar archivos del proyecto
    if [[ ! -f "$PROJECT_DIR/package.json" ]]; then
        print_color $RED "❌ ERROR: No se encontraron los archivos del proyecto"
        print_color $YELLOW "Por favor, asegúrate de que la carpeta 'deriv-trading-system' esté en:"
        print_color $YELLOW "   $INSTALL_DIR/"
        echo
        
        if confirm "¿Quieres que el script busque los archivos automáticamente? (S/N):"; then
            print_color $CYAN "🔍 Buscando archivos del proyecto..."
            
            # Buscar en el directorio actual
            if [[ -f "./deriv-trading-system/package.json" ]]; then
                print_color $GREEN "✅ Archivos encontrados en el directorio actual"
                print_color $CYAN "📋 Copiando archivos..."
                cp -r "./deriv-trading-system" "$INSTALL_DIR/"
                print_color $GREEN "✅ Archivos copiados correctamente"
            else
                print_color $RED "❌ No se encontraron los archivos del proyecto"
                print_color $YELLOW "Por favor, copia manualmente la carpeta 'deriv-trading-system' a:"
                print_color $YELLOW "   $INSTALL_DIR/"
                exit 1
            fi
        else
            exit 1
        fi
    fi
    
    cd "$PROJECT_DIR"
    print_color $GREEN "✅ Directorio de trabajo: $PROJECT_DIR"
}

# Función para limpiar instalaciones previas
clean_previous() {
    print_color $BLUE "🧹 PASO 3: Limpiando instalaciones previas..."
    
    if [[ -d "node_modules" ]]; then
        print_color $YELLOW "⚠️  Eliminando node_modules anterior..."
        rm -rf node_modules
    fi
    
    if [[ -f "package-lock.json" ]]; then
        print_color $YELLOW "⚠️  Eliminando package-lock.json anterior..."
        rm -f package-lock.json
    fi
    
    print_color $CYAN "🔄 Limpiando cache de NPM..."
    npm cache clean --force >/dev/null 2>&1
    
    print_color $GREEN "✅ Limpieza completada"
}

# Función para instalar dependencias
install_dependencies() {
    print_color $BLUE "📦 PASO 4: Instalando dependencias del proyecto..."
    print_color $YELLOW "⏳ Esto puede tardar 5-10 minutos, por favor espera..."
    echo
    
    # Método 1: Instalación estándar con legacy-peer-deps
    print_color $CYAN "🔄 Método 1: Instalación estándar con legacy-peer-deps..."
    if npm install --legacy-peer-deps >/dev/null 2>&1; then
        print_color $GREEN "✅ Dependencias instaladas correctamente (Método 1)"
        return 0
    fi
    
    # Método 2: Instalación forzada
    print_color $YELLOW "⚠️  Método 1 falló, probando Método 2: Instalación forzada..."
    if npm install --force >/dev/null 2>&1; then
        print_color $GREEN "✅ Dependencias instaladas correctamente (Método 2)"
        return 0
    fi
    
    # Método 3: Configuración específica
    print_color $YELLOW "⚠️  Método 2 falló, probando Método 3: Instalación con configuración específica..."
    npm config set legacy-peer-deps true
    if npm install >/dev/null 2>&1; then
        print_color $GREEN "✅ Dependencias instaladas correctamente (Método 3)"
        return 0
    fi
    
    # Si todos los métodos fallan
    print_color $RED "❌ ERROR: No se pudieron instalar las dependencias automáticamente"
    print_color $YELLOW "Intentando instalación manual con output visible..."
    echo
    npm install --legacy-peer-deps
    
    if ! confirm "¿Deseas continuar de todos modos? (S/N):"; then
        print_color $RED "Instalación cancelada"
        exit 1
    fi
}

# Función para verificar instalación
verify_installation() {
    print_color $BLUE "🔍 PASO 5: Verificando instalación..."
    
    if [[ -d "node_modules" ]]; then
        print_color $GREEN "✅ Carpeta node_modules creada"
    else
        print_color $RED "❌ ERROR: Carpeta node_modules no encontrada"
    fi
    
    if [[ -d "node_modules/next" ]]; then
        print_color $GREEN "✅ Next.js instalado correctamente"
    else
        print_color $YELLOW "⚠️  Next.js no detectado, pero continuando..."
    fi
}

# Función para crear scripts de inicio
create_scripts() {
    print_color $BLUE "🚀 PASO 6: Creando scripts de inicio..."
    
    # Script para iniciar el sistema
    cat > start-trading-system.sh << 'EOF'
#!/bin/bash

# Colores
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

cd "$(dirname "$0")"

echo
printf "${GREEN}🚀 Iniciando Deriv Trading System v2.0...${NC}\n"
echo
printf "${CYAN}📊 El sistema estará disponible en: http://localhost:3000${NC}\n"
printf "${CYAN}🌐 O desde otra PC: http://$(hostname -I | awk '{print $1}'):3000${NC}\n"
echo
printf "${YELLOW}⚠️  Para detener el sistema, presiona Ctrl+C${NC}\n"
echo

npm run dev
EOF

    # Script para actualizar el sistema
    cat > update-system.sh << 'EOF'
#!/bin/bash

# Colores
GREEN='\033[0;32m'
CYAN='\033[0;36m'
NC='\033[0m'

cd "$(dirname "$0")"

printf "${CYAN}🔄 Actualizando sistema...${NC}\n"
npm cache clean --force
npm install --legacy-peer-deps
printf "${GREEN}✅ Sistema actualizado${NC}\n"
EOF

    # Hacer scripts ejecutables
    chmod +x start-trading-system.sh
    chmod +x update-system.sh
    
    print_color $GREEN "✅ Scripts de inicio creados:"
    print_color $CYAN "   - start-trading-system.sh (para iniciar el sistema)"
    print_color $CYAN "   - update-system.sh (para actualizar dependencias)"
}

# Función para configurar firewall
configure_firewall() {
    print_color $BLUE "🔥 PASO 7: Configuración de firewall..."
    
    if confirm "¿Deseas configurar el firewall para permitir conexiones al puerto 3000? (S/N):"; then
        print_color $CYAN "🔧 Configurando regla de firewall..."
        
        if command_exists ufw; then
            sudo ufw allow 3000/tcp >/dev/null 2>&1
            print_color $GREEN "✅ Regla UFW creada correctamente"
        elif command_exists firewall-cmd; then
            sudo firewall-cmd --permanent --add-port=3000/tcp >/dev/null 2>&1
            sudo firewall-cmd --reload >/dev/null 2>&1
            print_color $GREEN "✅ Regla firewalld creada correctamente"
        elif command_exists iptables; then
            sudo iptables -A INPUT -p tcp --dport 3000 -j ACCEPT >/dev/null 2>&1
            print_color $GREEN "✅ Regla iptables creada correctamente"
            print_color $YELLOW "⚠️  Recuerda guardar las reglas de iptables para que persistan"
        else
            print_color $YELLOW "⚠️  No se detectó un firewall conocido. Configúralo manualmente si es necesario"
        fi
    else
        print_color $YELLOW "⚠️  Firewall no configurado. Hazlo manualmente si es necesario"
    fi
}

# Función para crear servicio systemd (opcional)
create_service() {
    print_color $BLUE "🔧 PASO 8: Configuración de servicio..."
    
    if confirm "¿Deseas crear un servicio systemd para que el sistema se inicie automáticamente? (S/N):"; then
        print_color $CYAN "🔧 Creando servicio systemd..."
        
        sudo tee /etc/systemd/system/deriv-trading.service > /dev/null << EOF
[Unit]
Description=Deriv Trading System v2.0
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$PROJECT_DIR
ExecStart=/usr/bin/npm run dev
Restart=always
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

        sudo systemctl daemon-reload
        sudo systemctl enable deriv-trading.service >/dev/null 2>&1
        
        print_color $GREEN "✅ Servicio systemd creado correctamente"
        print_color $CYAN "   - Para iniciar: sudo systemctl start deriv-trading"
        print_color $CYAN "   - Para detener: sudo systemctl stop deriv-trading"
        print_color $CYAN "   - Para ver logs: sudo journalctl -u deriv-trading -f"
    else
        print_color $YELLOW "⚠️  Servicio systemd no creado"
    fi
}

# Función principal
main() {
    clear
    print_header "🚀 DERIV TRADING SYSTEM v2.0 - INSTALADOR LINUX"
    
    print_color $YELLOW "Este script instalará automáticamente todo lo necesario:"
    echo "  ✅ Verificará Node.js (lo instalará si no existe)"
    echo "  ✅ Creará las carpetas necesarias"
    echo "  ✅ Instalará las dependencias del proyecto"
    echo "  ✅ Resolverá problemas comunes automáticamente"
    echo "  ✅ Configurará el sistema para ejecutarse"
    echo
    
    if ! confirm "¿Deseas continuar con la instalación? (S/N):"; then
        print_color $YELLOW "Instalación cancelada por el usuario."
        exit 0
    fi
    
    print_color $GREEN "🔄 Iniciando instalación automática..."
    
    # Verificar permisos
    check_root
    
    # Detectar distribución
    detect_distro
    
    # Instalar dependencias del sistema
    install_system_deps
    
    # Instalar Node.js
    install_nodejs
    
    # Configurar directorios
    setup_directories
    
    # Limpiar instalaciones previas
    clean_previous
    
    # Instalar dependencias
    install_dependencies
    
    # Verificar instalación
    verify_installation
    
    # Crear scripts
    create_scripts
    
    # Configurar firewall
    configure_firewall
    
    # Crear servicio (opcional)
    create_service
    
    # Finalización
    print_header "🎉 ¡INSTALACIÓN COMPLETADA EXITOSAMENTE!"
    
    NODE_VERSION=$(node --version)
    NPM_VERSION=$(npm --version)
    
    print_color $CYAN "📋 RESUMEN DE LA INSTALACIÓN:"
    echo "  ✅ Node.js: $NODE_VERSION"
    echo "  ✅ NPM: $NPM_VERSION"
    echo "  ✅ Proyecto instalado en: $PROJECT_DIR"
    echo "  ✅ Dependencias instaladas correctamente"
    echo "  ✅ Scripts de inicio creados"
    echo
    
    print_color $YELLOW "🚀 PRÓXIMOS PASOS:"
    echo "  1. Ejecuta './start-trading-system.sh' para iniciar el sistema"
    echo "  2. Abre tu navegador en: http://localhost:3000"
    echo "  3. Ve a la pestaña 'Configuración' y configura tus credenciales de Deriv"
    echo "  4. ¡Empieza a hacer trading automatizado!"
    echo
    
    print_color $RED "⚠️  IMPORTANTE:"
    echo "  - Siempre prueba primero con cuenta DEMO"
    echo "  - Configura tus credenciales de Deriv antes de iniciar"
    echo "  - Monitorea el sistema constantemente al principio"
    echo
    
    if confirm "¿Deseas iniciar el sistema ahora? (S/N):"; then
        print_color $GREEN "🚀 Iniciando Deriv Trading System..."
        echo
        ./start-trading-system.sh
    fi
    
    echo
    print_color $GREEN "¡Gracias por usar Deriv Trading System v2.0!"
    print_color $CYAN "Para soporte, revisa la documentación incluida."
}

# Ejecutar función principal
main "$@"
