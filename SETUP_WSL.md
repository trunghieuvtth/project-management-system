# 🐧 Hướng dẫn Cài đặt trên Ubuntu WSL

## 📋 Yêu cầu hệ thống

### Từ Windows
- [x] WSL2 đã cài (Ubuntu 22.04+)
- [x] Git đã cài
- [x] Docker Desktop hoặc WSL2 Docker integration

### Kiểm tra WSL
```bash
# Trên Windows PowerShell
wsl --list --verbose
# Hoặc
wsl -l -v
```

---

## 🚀 Cách 1: Cài đặt tự động (Khuyến nghị)

### Bước 1: Mở WSL
```bash
# Trên Windows
wsl
# Hoặc
ubuntu
```

### Bước 2: Chạy script cài đặt
```bash
cd ~
git clone https://github.com/trunghieuvtth/sokhcn-tayninh-pms.git
cd sokhcn-tayninh-pms

# Chạy script cài đặt
chmod +x setup-wsl.sh
./setup-wsl.sh
```

**Script sẽ tự động:**
1. ✅ Kiểm tra dependencies (Docker, Node.js, npm)
2. ✅ Cài đặt nếu thiếu
3. ✅ Clone repository
4. ✅ Cấu hình environment
5. ✅ Cài backend + frontend dependencies
6. ✅ Khởi động database (PostgreSQL + Redis)
7. ✅ Chạy migrations + seed data
8. ✅ Khởi động tất cả services
9. ✅ Tạo AGENTS.md cho Hermes

### Bước 3: Truy cập
```
Frontend:  http://localhost:5173
Backend:   http://localhost:3000
Swagger:   http://localhost:3000/api/docs
Login:     admin@sokhcn-tayninh.gov.vn
Password:  Admin@123456
```

---

## 🛠️ Cách 2: Cài đặt thủ công

### Bước 1: Cài dependencies
```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin nodejs npm git

# Thêm user vào docker group
sudo usermod -aG docker $USER
newgrp docker
```

### Bước 2: Clone repository
```bash
cd ~
git clone https://github.com/trunghieuvtth/sokhcn-tayninh-pms.git
cd sokhcn-tayninh-pms
```

### Bước 3: Cấu hình environment
```bash
cp .env.production .env

# Tạo JWT_SECRET
export JWT_SECRET=$(openssl rand -hex 32)
echo "JWT_SECRET=$JWT_SECRET" >> .env

# Tạo DB password
export DB_PASSWORD=$(openssl rand -base64 16)
echo "DB_PASSWORD=$DB_PASSWORD" >> .env
```

### Bước 4: Khởi động database
```bash
docker compose up -d postgres redis

# Đợi 5 giây
sleep 5

# Chạy migrations
cd backend
npx prisma migrate deploy
cd ..
```

### Bước 5: Cài dependencies
```bash
# Backend
cd backend
npm install
cd ..

# Frontend
cd frontend
npm install
cd ..
```

### Bước 6: Chạy seed data
```bash
cd backend
npx prisma db seed
cd ..
```

### Bước 7: Khởi động tất cả
```bash
docker compose up -d
```

### Bước 8: Kiểm tra
```bash
# Xem status
docker compose ps

# Xem logs
docker compose logs -f

# Truy cập
# http://localhost:5173 (Frontend)
# http://localhost:3000 (Backend)
```

---

## 🔗 Tích hợp với Hermes

### Tạo AGENTS.md
Script tự động tạo AGENTS.md cho project. Nếu chưa có:

```bash
cd ~/sokhcn-tayninh-pms

cat > AGENTS.md << 'EOF'
# AGENTS.md

Bạn đang làm việc trên hệ thống quản lý đề tài khoa học và công nghệ.

## Tech Stack
- **Frontend**: React 18 + Ant Design 5 + Vite
- **Backend**: NestJS 10 + Prisma ORM + PostgreSQL
- **Infra**: Docker Compose

## Important Paths
- Backend: `backend/src/`
- Frontend: `frontend/src/`
- Database: `backend/prisma/schema.prisma`

## Commands
```bash
# Backend dev
cd backend && npm run dev

# Frontend dev  
cd frontend && npm run dev

# Start all services
docker compose up -d
```
EOF
```

### Sử dụng Hermes trong WSL
```bash
# Từ Windows
hermes

# Hoặc vào WSL rồi chạy
wsl
hermes
```

Hermes sẽ tự động load AGENTS.md và biết context project.

---

## 📁 Cấu trúc thư mục

```
~/sokhcn-tayninh-pms/
├── backend/              # NestJS API
│   ├── src/modules/     # 16 modules
│   ├── prisma/          # Database schema
│   └── package.json
├── frontend/            # React UI
│   ├── src/pages/      # 8 pages
│   └── package.json
├── AGENTS.md           # Hermes context
├── docker-compose.yml  # Docker config
└── .env               # Environment variables
```

---

## 🔄 Commands thường dùng

### Quản lý services
```bash
# Start all
docker compose up -d

# Stop all
docker compose down

# Restart
docker compose restart

# Xem logs
docker compose logs -f

# Xem status
docker compose ps
```

### Backend
```bash
cd backend

# Dev mode (hot reload)
npm run dev

# Build
npm run build

# Production
npm run start:prod

# Migrations
npx prisma migrate dev
npx prisma migrate deploy

# Reset database
npx prisma db push --force
npx prisma db seed
```

### Frontend
```bash
cd frontend

# Dev mode
npm run dev

# Build
npm run build

# Preview production build
npm run preview
```

### Database
```bash
# Access PostgreSQL
docker compose exec postgres psql -U postgres -d project_management

# Access Redis
docker compose exec redis redis-cli

# Backup database
docker compose exec postgres pg_dump -U postgres project_management > backup.sql

# Restore
docker compose exec -T postgres psql -U postgres project_management < backup.sql
```

---

## 🔧 Troubleshooting

### Port conflict
```bash
# Check port 5173 (frontend)
lsof -i :5173

# Check port 3000 (backend)
lsof -i :3000

# Stop conflicting services
sudo fuser -k 5173/tcp
sudo fuser -k 3000/tcp
```

### Database connection refused
```bash
# Check PostgreSQL is running
docker compose ps postgres

# Restart PostgreSQL
docker compose restart postgres

# Check connection string
grep DATABASE_URL .env
# Phải có: postgresql://postgres:PASSWORD@localhost:5432/project_management?schema=public
```

### Docker not running
```bash
# Start Docker service
sudo systemctl start docker
sudo systemctl enable docker

# Or for WSL2 Docker integration
# Mở Docker Desktop → Settings → Resources → WSL Integration
# Enable: Ubuntu
```

### Permission denied
```bash
# Add user to docker group
sudo usermod -aG docker $USER

# Apply changes (logout/login or)
newgrp docker

# Fix file permissions
chmod -R 755 backend/node_modules
chmod -R 755 frontend/node_modules
```

### Windows file permissions (WSL)
```bash
# If you see "permission denied" on Windows files
# Change Windows file permissions first
# Then in WSL:
chmod -R +x backend/
chmod -R +x frontend/
```

---

## 🎯 Next Steps

### 1. Access Dashboard
```
http://localhost:5173
Login: admin@sokhcn-tayninh.gov.vn
Password: Admin@123456
```

### 2. Test API
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sokhcn-tayninh.gov.vn","password":"Admin@123456"}'

# Get projects
curl http://localhost:3000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Swagger Docs
```
http://localhost:3000/api/docs
```

### 4. Deploy to Production
```bash
# Build production
cd frontend && npm run build
cd ../backend && npm run build

# Run migrations
npx prisma migrate deploy

# Start production
npm run start:prod
```

---

## 📞 Support

- **GitHub Issues**: https://github.com/trunghieuvtth/sokhcn-tayninh-pms/issues
- **Email**: admin@sokhcn-tayninh.gov.vn
- **Phone**: 0266.3815.678

---

## ✅ Checklist

- [ ] WSL2 đã cài
- [ ] Docker đã cài và chạy
- [ ] Node.js 18+ đã cài
- [ ] Git đã cài
- [ ] Clone repository
- [ ] Chạy setup script
- [ ] Truy cập được frontend
- [ ] Login thành công
- [ ] Hermes đã tích hợp (AGENTS.md)

---

**Chúc bạn thành công!** 🎉
