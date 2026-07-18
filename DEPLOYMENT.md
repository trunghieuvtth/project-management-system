# ========================================
# Hướng dẫn triển khai - Hệ thống Quản lý Đề tài KHCN
# Sở Khoa học và Công nghệ Tây Ninh
# ========================================

## Yêu cầu hệ thống

### Tối thiểu
- CPU: 4 cores
- RAM: 8 GB
- Storage: 50 GB SSD
- OS: Ubuntu 22.04 LTS
- Docker: 20.10+
- Docker Compose: 2.0+

### Khuyến nghị
- CPU: 8 cores
- RAM: 16 GB
- Storage: 100 GB SSD
- OS: Ubuntu 22.04 LTS
- Domain: sokhcn-tayninh.gov.vn

## Triển khai nhanh

### 1. Clone repository
```bash
git clone https://github.com/trunghieuvtth/project-management-system.git
cd project-management-system
```

### 2. Cấu hình environment
```bash
cp .env.production .env
nano .env
# Cập nhật các giá trị:
# - DB_PASSWORD
# - JWT_SECRET
# - SMTP_USER, SMTP_PASS
# - EMAIL_FROM
```

### 3. Khởi động dịch vụ
```bash
docker compose -f docker-compose.prod.yml up -d
```

### 4. Chạy migrations
```bash
docker compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy
docker compose -f docker-compose.prod.yml exec backend npx prisma db seed
```

### 5. Kiểm tra sức khỏe
```bash
curl http://localhost/api/health
# Response: {"status":"ok"}
```

### 6. Truy cập
- Frontend: https://sokhcn-tayninh.gov.vn
- API: https://sokhcn-tayninh.gov.vn/api
- API Docs: https://sokhcn-tayninh.gov.vn/api/docs

## Quản lý dịch vụ

### Xem logs
```bash
docker compose -f docker-compose.prod.yml logs -f backend
docker compose -f docker-compose.prod.yml logs -f frontend
```

### Restart dịch vụ
```bash
docker compose -f docker-compose.prod.yml restart backend
```

### Cập nhật code
```bash
git pull
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d
```

### Xóa containers (không xóa data)
```bash
docker compose -f docker-compose.prod.yml down
```

## Backup & Recovery

### Backup database
```bash
docker compose -f docker-compose.prod.yml exec postgres pg_dump -U sni_app sni_db > backup_$(date +%Y%m%d).sql
```

### Restore database
```bash
docker compose -f docker-compose.prod.yml exec -T postgres psql -U sni_app sni_db < backup_20260718.sql
```

### Backup uploads
```bash
tar -czf uploads_backup_$(date +%Y%m%d).tar.gz uploads/
```

## Monitoring

### Kiểm tra trạng thái
```bash
docker compose -f docker-compose.prod.yml ps
```

### Kiểm tra disk usage
```bash
docker system df
```

### Xóa images cũ
```bash
docker image prune -a
```

## SSL Certificate (Let's Encrypt)

```bash
docker compose -f docker-compose.prod.yml run --rm certbot certonly \
  --webroot --webroot-path=/var/www/certbot \
  -d sokhcn-tayninh.gov.vn -d www.sokhcn-tayninh.gov.vn
```

## Troubleshooting

### Backend không khởi động
```bash
docker compose -f docker-compose.prod.yml logs backend
# Kiểm tra DATABASE_URL, JWT_SECRET
```

### Frontend không hiển thị
```bash
docker compose -f docker-compose.prod.yml logs frontend
# Kiểm tra proxy_pass trong nginx.conf
```

### Database kết nối thất bại
```bash
docker compose -f docker-compose.prod.yml logs postgres
# Kiểm tra POSTGRES_PASSWORD, POSTGRES_DB
```

## Liên hệ hỗ trợ

- Email: admin@sokhcn-tayninh.gov.vn
- Phone: 0266.3815.678
- Website: https://sokhcn-tayninh.gov.vn
