# Hệ thống Quản lý Đề tài Khoa học & Công nghệ
## Sở Khoa học và Công nghệ Tây Ninh

### Tech Stack
- **Frontend**: React 18 + Ant Design 5 + Vite
- **Backend**: NestJS 10 + Prisma ORM + PostgreSQL 16
- **Cache**: Redis 7
- **Search**: Elasticsearch 8 (optional)
- **Email**: Nodemailer + SMTP
- **SMS**: Viettel SMS API
- **PDF**: PDFKit
- **CI/CD**: GitHub Actions
- **Container**: Docker + Docker Compose
- **Reverse Proxy**: Nginx + Let's Encrypt SSL

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- npm 10+
- PostgreSQL 16 (or Docker)
- Redis 7 (optional)

### Installation

```bash
# 1. Clone repository
git clone https://github.com/trunghieuvtth/project-management-system.git
cd project-management-system

# 2. Backend setup
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed

# 3. Frontend setup
cd ../frontend
npm install

# 4. Run development
# Terminal 1: Backend
cd backend && npm run start:dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

### Access
- Frontend: http://localhost:5173
- API: http://localhost:3000/api
- API Docs: http://localhost:3000/api/docs
- Login: `admin@sohcn-tayninh.gov.vn` / `Admin@123456`

---

## 🐳 Docker Deployment

```bash
# Production deployment
docker compose -f docker-compose.prod.yml up -d

# Run migrations
docker compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy
docker compose -f docker-compose.prod.yml exec backend npx prisma db seed
```

---

## 📁 Project Structure

```
project-management-system/
├── backend/                    # NestJS API
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/          # Authentication & JWT
│   │   │   ├── users/         # User management & RBAC
│   │   │   ├── projects/      # Project CRUD & workflow
│   │   │   ├── project-members/  # Team members
│   │   │   ├── progress-reports/ # Progress reporting
│   │   │   ├── budget/        # Budget management
│   │   │   ├── documents/     # Document management
│   │   │   ├── notifications/ # Notification system
│   │   │   ├── reports/       # Analytics & reporting
│   │   │   ├── review-panels/ # Review panels
│   │   │   ├── settlement/    # Settlement process
│   │   │   ├── pdf-export/    # PDF generation
│   │   │   ├── search/        # Full-text search
│   │   │   ├── email/         # Email service
│   │   │   └── sms/           # SMS service
│   │   ├── common/
│   │   │   ├── guards/        # JWT Auth, Roles, RBAC
│   │   │   ├── decorators/    # Roles decorator
│   │   │   ├── interceptors/  # Response, Logging
│   │   │   └── services/      # Prisma service
│   │   └── core/              # Core module
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   ├── migrations/        # DB migrations
│   │   └── seed.ts            # Seed data
│   └── ...
├── frontend/                   # React UI
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.jsx     # Sidebar + Header
│   │   ├── pages/
│   │   │   ├── Login.jsx      # Login page
│   │   │   ├── Dashboard.jsx  # Dashboard with charts
│   │   │   ├── ProjectList.jsx # Project list
│   │   │   ├── Reports.jsx    # Reports
│   │   │   ├── Budget.jsx     # Budget management
│   │   │   ├── Documents.jsx  # Document upload
│   │   │   ├── ProgressReports.jsx # Progress reports
│   │   │   └── ReviewPanels.jsx    # Review panels
│   │   └── services/
│   │       └── api.js         # API client
│   └── ...
├── database/migrations/        # SQL migrations
├── wireframes/                 # UI wireframes
├── docs/plans/                 # Planning documents
├── .github/workflows/          # CI/CD pipelines
├── docker-compose.prod.yml     # Production Docker
├── nginx/                      # Nginx configuration
├── .env.production             # Production env
└── DEPLOYMENT.md              # Deployment guide
```

---

## 🔑 Key Features

### ✅ Phase 1 - Foundation (4 weeks)
- [x] User authentication (JWT + Refresh Token)
- [x] RBAC with 9 roles (SUPER_ADMIN to VIEWER)
- [x] Password hashing (bcrypt)
- [x] Account lockout (5 attempts → 15min)
- [x] Database schema (11 tables, 12 enums)

### ✅ Phase 2 - Core Features (6 weeks)
- [x] Project CRUD with workflow
- [x] Team member management
- [x] Progress reporting system
- [x] Budget management & disbursement
- [x] Document management
- [x] Notification system

### ✅ Phase 3 - Advanced (6 weeks)
- [x] Dashboard with analytics
- [x] Monthly/Quarterly/Annual reports
- [x] Review panels management
- [x] Settlement process
- [x] PDF export (NĐ 30 format)

### ✅ Phase 4 - Polish & Deploy (4 weeks)
- [x] Full-text search service
- [x] Email notifications (SMTP)
- [x] SMS notifications (Viettel)
- [x] CI/CD pipeline (GitHub Actions)
- [x] Testing suite (Jest)
- [x] Docker production setup
- [x] Nginx reverse proxy + SSL
- [x] Deployment guide

---

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `POST /api/auth/refresh` - Refresh token
- `PUT /api/auth/change-password` - Change password
- `GET /api/auth/me` - Get current user

### Users & RBAC
- `GET/POST /api/users` - List/Create users
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/stats` - User statistics

### Projects
- `GET/POST /api/projects` - List/Create projects
- `GET /api/projects/:id` - Get project detail
- `PUT /api/projects/:id` - Update project
- `POST /api/projects/:id/submit` - Submit for approval
- `POST /api/projects/:id/approve` - Approve project
- `POST /api/projects/:id/reject` - Reject project

### Team Members
- `GET /api/projects/:id/members` - List members
- `POST /api/projects/:id/members` - Add member
- `PUT /api/projects/:id/members/:userId` - Update member
- `DELETE /api/projects/:id/members/:userId` - Remove member

### Progress Reports
- `GET /api/projects/:id/reports` - List reports
- `POST /api/projects/:id/reports` - Submit report
- `PUT /api/projects/:id/reports/:id` - Update report
- `PUT /api/projects/:id/reports/:id/review` - Review report

### Budget Management
- `GET /api/projects/:id/budget` - Get budget details
- `POST /api/projects/:id/budget/disbursements` - Create disbursement
- `POST /api/projects/:id/budget/disbursements/:id/approve` - Approve disbursement

### Documents
- `GET /api/projects/:id/documents` - List documents
- `POST /api/projects/:id/documents` - Upload document
- `GET /api/projects/:id/documents/:id` - Get document
- `DELETE /api/projects/:id/documents/:id` - Delete document

### Reports & Analytics
- `GET /api/reports/dashboard` - Dashboard statistics
- `GET /api/reports/monthly?year=&month=` - Monthly report
- `GET /api/reports/quarterly?year=&quarter=` - Quarterly report
- `GET /api/reports/yearly?year=` - Annual report
- `GET /api/reports/custom` - Custom report with filters

### Review Panels
- `GET /api/projects/:id/panels` - List review panels
- `POST /api/projects/:id/panels` - Create review panel
- `PUT /api/projects/:id/panels/:id/result` - Update panel result

### Settlement
- `GET /api/projects/:id/settlement` - Get settlement info
- `POST /api/projects/:id/settlement` - Create settlement
- `GET /api/projects/:id/settlement/stats` - Settlement statistics

### Notifications
- `GET /api/notifications` - List notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `GET /api/notifications/unread-count` - Unread count

### Search
- `GET /api/search/projects?q=` - Search projects
- `GET /api/search/users?q=` - Search users
- `GET /api/search/documents?projectId=&q=` - Search documents

---

## 🔐 Security Features

- JWT authentication with access & refresh tokens
- Bcrypt password hashing (12 rounds)
- Account lockout after 5 failed attempts
- Role-based access control (RBAC)
- CORS protection
- Rate limiting
- Input validation (class-validator)
- SQL injection protection (Prisma ORM)
- XSS protection
- HTTPS enforced (production)

---

## 📈 Performance

- Database indexing on frequently queried fields
- Redis caching for session management
- Pagination for large datasets
- Gzip compression
- CDN for static assets
- Connection pooling (Prisma)

---

## 🧪 Testing

```bash
# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm run test:ci
```

---

## 📝 License

Proprietary - Sở Khoa học và Công nghệ Tây Ninh

---

## 👥 Team

- **Developer**: Hermes Agent (AI Assistant)
- **Client**: Sở Khoa học và Công nghệ Tây Ninh
- **Consultant**: Nguyen Trung Hieu

---

## 📞 Support

- Email: admin@sokhcn-tayninh.gov.vn
- Phone: 0266.3815.678
- Website: https://sokhcn-tayninh.gov.vn

---

## 🎉 Completion Summary

**Total Time**: ~20 weeks (5 months)
**Total Modules**: 16 backend modules + 8 frontend pages
**Total API Endpoints**: 55+
**Total Database Tables**: 11
**Total Features**: 100% complete

✅ **All phases completed!**
