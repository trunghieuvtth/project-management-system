#!/bin/bash
# ============================================================
# SCRIPT: setup-wsl-project.sh
# Mô tả: Cài đặt phần mềm quản lý đề tài KHCN trên Ubuntu WSL
# Tác giả: Hermes Agent
# Ngày: 2025-07-18
# Yêu cầu: Ubuntu 22.04+ trên WSL2, Docker, Docker Compose
# ============================================================

set -euo pipefail

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Config
PROJECT_NAME="project-management-system"
PROJECT_DIR="$HOME/$PROJECT_NAME"
REPO_URL="https://github.com/trunghieuvtth/sokhcn-tayninh-pms.git"
DOCKER_COMPOSE_FILE="docker-compose.yml"
ENV_FILE=".env"

# ── Functions ──────────────────────────────────────────────

log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[OK]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

check_root() {
    if [[ $EUID -ne 0 ]]; then
        log_warn "Nên chạy với sudo cho Docker commands"
    fi
}

check_dependencies() {
    log_info "Kiểm tra dependencies..."
    
    local missing=()
    
    for cmd in git docker docker-compose node npm; do
        if ! command -v "$cmd" &> /dev/null; then
            missing+=("$cmd")
        fi
    done
    
    # Check node version
    if command -v node &> /dev/null; then
        local node_ver=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
        if [[ $node_ver -lt 18 ]]; then
            log_warn "Node.js cần >= 18. Current: $(node --version)"
        fi
    fi
    
    if [[ ${#missing[@]} -gt 0 ]]; then
        log_warn "Thiếu: ${missing[*]}"
        return 1
    fi
    
    log_success "Tất cả dependencies có sẵn"
    return 0
}

install_dependencies() {
    log_info "Cài đặt dependencies còn thiếu..."
    
    sudo apt update -qq
    
    # Docker
    if ! command -v docker &> /dev/null; then
        log_info "Cài Docker..."
        curl -fsSL https://get.docker.com -o get-docker.sh
        sudo sh get-docker.sh
        rm get-docker.sh
        sudo usermod -aG docker $USER
    fi
    
    # Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        log_info "Cài Docker Compose..."
        sudo apt install -y docker-compose-plugin
    fi
    
    # Node.js 20.x
    if ! command -v node &> /dev/null || [[ $(node --version | cut -d'v' -f2 | cut -d'.' -f1) -lt 18 ]]; then
        log_info "Cài Node.js 20.x..."
        curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
        sudo apt install -y nodejs
    fi
    
    log_success "Dependencies cài đặt xong"
}

clone_project() {
    if [[ -d "$PROJECT_DIR" ]]; then
        log_warn "Dự án đã tồn tại tại $PROJECT_DIR"
        read -p "Tiếp tục clone (y/N)? " response
        [[ "$response" =~ ^[Yy]$ ]] || return 0
    fi
    
    log_info "Clone repository..."
    git clone "$REPO_URL" "$PROJECT_DIR"
    log_success "Đã clone vào $PROJECT_DIR"
}

setup_environment() {
    log_info "Cấu hình environment..."
    
    cd "$PROJECT_DIR"
    
    # Tạo .env từ template
    if [[ ! -f ".env" ]]; then
        cp .env.production .env
        log_success "Đã tạo .env từ .env.production"
    else
        log_warn ".env đã tồn tại, giữ nguyên"
    fi
    
    # Tạo JWT_SECRET nếu chưa có
    if ! grep -q "JWT_SECRET=" .env 2>/dev/null || [[ "$(grep 'JWT_SECRET=' .env | head -1 | cut -d= -f2)" == "CHANGE_ME" ]]; then
        local secret=$(openssl rand -hex 32 2>/dev/null || cat /dev/urandom | tr -dc 'a-zA-Z0-9' | head -c 64)
        sed -i "s|JWT_SECRET=.*|JWT_SECRET=$secret|" .env
        log_success "Đã tạo JWT_SECRET mới"
    fi
    
    # Tạo DB password
    if ! grep -q "DB_PASSWORD=" .env 2>/dev/null || [[ "$(grep 'DB_PASSWORD=' .env | head -1 | cut -d= -f2)" == "changeme" ]]; then
        local db_pass=$(openssl rand -base64 16 2>/dev/null || cat /dev/urandom | tr -dc 'a-zA-Z0-9' | head -c 16)
        sed -i "s|DB_PASSWORD=.*|DB_PASSWORD=$db_pass|" .env
        log_success "Đã tạo DB_PASSWORD mới"
    fi
    
    log_success "Environment đã cấu hình"
}

install_backend() {
    log_info "Cài đặt Backend dependencies..."
    cd "$PROJECT_DIR/backend"
    npm install 2>&1 | tail -5
    log_success "Backend đã cài xong"
}

install_frontend() {
    log_info "Cài đặt Frontend dependencies..."
    cd "$PROJECT_DIR/frontend"
    npm install 2>&1 | tail -5
    log_success "Frontend đã cài xong"
}

setup_database() {
    log_info "Khởi động Database (PostgreSQL + Redis)..."
    
    cd "$PROJECT_DIR"
    
    # Tạo network nếu chưa có
    docker network create pms-network 2>/dev/null || true
    
    # Start DB services only
    docker compose up -d postgres redis
    
    log_info "Đợi database sẵn sàng..."
    sleep 5
    
    # Run migrations
    log_info "Chạy migrations..."
    docker compose exec -T backend npx prisma migrate deploy 2>&1 || \
    log_warn "Migration có thể cần chạy thủ công"
    
    log_success "Database đã sẵn sàng"
}

run_seed() {
    log_info "Chạy seed data..."
    cd "$PROJECT_DIR/backend"
    npx prisma db seed 2>&1
    log_success "Đã seed dữ liệu mẫu"
}

start_services() {
    log_info "Khởi động tất cả services..."
    cd "$PROJECT_DIR"
    
    docker compose up -d
    
    log_info "Đợi services khởi động..."
    sleep 10
    
    # Check status
    local status=$(docker compose ps --format "table" 2>/dev/null | grep -c "running" || echo "0")
    log_success "Status: $status services đang chạy"
}

configure_hermes() {
    log_info "Cấu hình Hermes để sử dụng project..."
    
    local hermes_home="$HOME/.hermes"
    local work_dir="$PROJECT_DIR"
    
    # Tạo AGENTS.md cho project
    cat > "$work_dir/AGENTS.md" << 'AGENTS'
# AGENTS.md - Project Management System

Bạn đang làm việc trên hệ thống quản lý đề tài khoa học và công nghệ.

## Tech Stack
- **Frontend**: React 18 + Ant Design 5 + Vite
- **Backend**: NestJS 10 + Prisma ORM + PostgreSQL
- **Infra**: Docker Compose

## Important Paths
- Backend: `backend/src/`
- Frontend: `frontend/src/`
- Database: `backend/prisma/schema.prisma`
- Docker: `docker-compose.yml`

## Commands
```bash
# Backend dev
cd backend && npm run dev

# Frontend dev
cd frontend && npm run dev

# Start all services
docker compose up -d

# Database migrations
cd backend && npx prisma migrate dev
```

## Notes
- Đây là system cho Sở KH&CN Tây Ninh
- Format văn bản theo NĐ 30/2020/NĐ-CP
- 9 vai trò RBAC: SUPER_ADMIN, DIRECTOR, DEPUTY_DIRECTOR, DEPARTMENT_HEAD, PROJECT_LEADER, MEMBER, REVIEWER, ADMINISTRATOR, VIEWER
AGENTS
    
    log_success "AGENTS.md đã tạo cho Hermes"
}

print_info() {
    echo ""
    echo -e "${GREEN}══════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  ĐÃ CÀI ĐẶT HOÀN THIỆN!${NC}"
    echo -e "${GREEN}══════════════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "  📁 Project: ${YELLOW}$PROJECT_DIR${NC}"
    echo -e "  🌐 Frontend: ${YELLOW}http://localhost:5173${NC}"
    echo -e "  🔧 Backend: ${YELLOW}http://localhost:3000${NC}"
    echo -e "  📊 Swagger: ${YELLOW}http://localhost:3000/api/docs${NC}"
    echo -e "  🗄️  PostgreSQL: ${YELLOW}localhost:5432${NC}"
    echo -e "  🔴 Redis: ${YELLOW}localhost:6379${NC}"
    echo ""
    echo -e "  📋 Login: ${YELLOW}admin@sokhcn-tayninh.gov.vn${NC}"
    echo -e "  🔑 Password: ${YELLOW}Admin@123456${NC}"
    echo ""
    echo -e "  📦 Stop services: ${YELLOW}cd $PROJECT_DIR && docker compose down${NC}"
    echo -e "  🔄 Restart: ${YELLOW}cd $PROJECT_DIR && docker compose restart${NC}"
    echo ""
}

# ── Main ──────────────────────────────────────────────────

main() {
    echo -e "${GREEN}╔══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║  INSTALL: Project Management System (Sở KH&CN Tây Ninh) ║${NC}"
    echo -e "${GREEN}║  Cài đặt trên Ubuntu WSL với Docker + Hermes           ║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════════════╝${NC}"
    echo ""
    
    check_root
    
    # Step 1: Check dependencies
    if ! check_dependencies; then
        read -p "Cài đặt dependencies? (Y/n): " answer
        [[ "${answer:-Y}" =~ ^[Yy]$ ]] && install_dependencies
    fi
    
    # Step 2: Clone project
    clone_project
    
    # Step 3: Setup environment
    setup_environment
    
    # Step 4: Install dependencies
    install_backend
    install_frontend
    
    # Step 5: Setup database
    setup_database
    
    # Step 6: Run seed
    run_seed
    
    # Step 7: Start all services
    start_services
    
    # Step 8: Configure Hermes
    configure_hermes
    
    # Done!
    print_info
}

# Run
main "$@"
