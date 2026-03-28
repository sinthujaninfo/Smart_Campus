# 🎓 Campus Hub - Quick Reference Guide

## Project Information at a Glance

| Field | Value |
|-------|-------|
| **Project Name** | Campus Hub |
| **Full Name** | Smart Campus Operations Hub |
| **Version** | 0.0.1-SNAPSHOT |
| **Course** | IT3030 PAF 2026 |
| **Institution** | SLIIT |
| **Repository** | it3030-paf-2026-smart-campus-group08 |
| **Owner** | diltan-codes |
| **Status** | ✅ Active Development |
| **Last Updated** | April 10, 2026 |

---

## 📋 What is Campus Hub?

Campus Hub is a **comprehensive smart campus management platform** that helps educational institutions:
- 📚 Manage campus resources and facilities
- 📅 Handle booking and reservation systems
- 🔧 Track maintenance and incident tickets
- 🔔 Send real-time notifications to users

---

## 🏗️ Architecture

### Backend
- **Framework:** Spring Boot 4.0.5
- **Language:** Java 17
- **Database:** MongoDB (primary), MySQL (optional)
- **Authentication:** OAuth 2.0 with JWT
- **Port:** 8080
- **Build:** Maven

### Frontend
- **Framework:** React 18.3
- **Build Tool:** Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Port:** 5173 (dev server)

---

## 📦 4 Core Modules

### 1. Facilities & Assets Catalogue (Module A)
**What:** Manage campus resources like classrooms, labs, auditoriums  
**API:** `/api/resources`  
**Features:** CRUD, filtering, capacity management, availability scheduling

### 2. Booking Management (Module B)
**What:** Handle resource reservations  
**API:** `/api/bookings`  
**Features:** Conflict detection, workflow management, status tracking

### 3. Incident Ticketing (Module C)
**What:** Track maintenance and facilities issues  
**API:** `/api/tickets`  
**Features:** Ticket workflow, technician assignment, comments, attachments

### 4. Notifications (Module D)
**What:** Keep users informed about system events  
**API:** `/api/notifications`  
**Features:** In-app notifications, SMS delivery, read/unread tracking

---

## 🚀 Quick Start

### Prerequisites
```bash
Java 17+
Node.js 22+
MongoDB (Atlas or local)
Git
```

### Start Backend
```bash
# Navigate to project root
cd campus-hub

# Configure MongoDB URI in:
# src/main/resources/application.properties

# Run backend
./mvnw spring-boot:run

# Backend available at: http://localhost:8080
```

### Start Frontend
```bash
# Navigate to frontend
cd frontend1

# Install dependencies
npm install

# Start dev server
npm run dev

# Frontend available at: http://localhost:5173
```

---

## 📡 Key API Endpoints

### Resources
```
GET    /api/resources              List all resources
POST   /api/resources              Create resource
GET    /api/resources/{id}         Get resource
PUT    /api/resources/{id}         Update resource
DELETE /api/resources/{id}         Delete resource
```

### Bookings
```
GET    /api/bookings               List bookings
POST   /api/bookings               Create booking
GET    /api/bookings/{id}          Get booking
PATCH  /api/bookings/{id}          Update status
```

### Tickets
```
GET    /api/tickets                List tickets
POST   /api/tickets                Create ticket
GET    /api/tickets/{id}           Get ticket
PATCH  /api/tickets/{id}           Update ticket
DELETE /api/tickets/{id}           Delete ticket
```

### Notifications
```
GET    /api/notifications          Get notifications
PATCH  /api/notifications/{id}     Mark read/unread
```

---

## 🔄 Booking Workflow

```
User creates booking
        ↓
System checks for conflicts
        ↓
If conflict detected → Notification sent
        ↓
If no conflict → PENDING status
        ↓
Admin approves/rejects
        ↓
APPROVED or REJECTED
```

---

## 🎫 Ticket Workflow

```
OPEN (New issue reported)
  ↓
IN_PROGRESS (Assigned to technician)
  ↓
RESOLVED (Issue fixed)
  ↓
CLOSED (Finalized)

Alternative: REJECTED (Invalid/Duplicate)
```

---

## 🔐 User Roles

| Role | Permissions |
|------|-------------|
| **ADMIN** | Full access, approve/reject bookings, close tickets |
| **TECHNICIAN** | View resources, manage assigned tickets |
| **STUDENT** | Book resources, submit tickets |
| **STAFF** | Book resources, manage department resources |
| **GUEST** | Read-only access to resources |

---

## 📁 Project Structure Overview

```
campus-hub/
├── Backend:  src/main/java/com/sliit/bookingmodule/
├── Frontend: frontend1/
├── Config:   pom.xml, application.properties
├── CI/CD:    .github/workflows/ci.yml
└── Docs:     README.md, CAMPUS_HUB_SUMMARY.md
```

---

## 🛠️ Development Commands

### Backend
```bash
# Build
./mvnw clean package

# Run with hot reload
./mvnw spring-boot:run

# Run tests
./mvnw test
```

### Frontend
```bash
# Install dependencies
npm install

# Development server
npm run dev

# Build for production
npm run build

# Type check
npm run typecheck

# Lint code
npm run lint
```

---

## 🔌 Integration Points

### Frontend → Backend Communication
- Frontend runs on: `http://localhost:5173`
- Backend runs on: `http://localhost:8080`
- Proxy configured in: `frontend1/vite.config.ts`
- All `/api` requests proxied to backend

### Authentication Flow
1. User logs in via OAuth 2.0
2. JWT token issued by backend
3. Token included in API requests
4. Backend validates JWT on protected endpoints

### Database
- MongoDB stores all application data
- Connection string in: `src/main/resources/application.properties`

---

## 📊 Technology Stack Summary

| Category | Technologies |
|----------|---------------|
| Backend | Spring Boot, Java 17, Spring Security, Spring Data MongoDB |
| Frontend | React, Vite, TypeScript, Tailwind CSS, Axios |
| Database | MongoDB, MySQL (optional) |
| Messaging | Twilio (SMS), Toast notifications |
| Build | Maven (backend), npm (frontend) |
| CI/CD | GitHub Actions |
| Utilities | Lombok, jsPDF, date-fns, Lucide Icons |

---

## ✅ Checklist for Running Campus Hub

- [ ] Java 17+ installed
- [ ] Node.js 22+ installed
- [ ] MongoDB connection configured
- [ ] Backend running on port 8080
- [ ] Frontend running on port 5173
- [ ] Can access `http://localhost:5173`
- [ ] Can see backend responses in network tab
- [ ] Notifications received when booking/ticket changes

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| `README.md` | Project overview and setup |
| `CAMPUS_HUB_PROJECT_OVERVIEW.md` | Detailed architecture and features |
| `CAMPUS_HUB_SUMMARY.md` | Complete project summary |
| `frontend1/OAUTH_SETUP.md` | OAuth configuration guide |

---

## 🐛 Troubleshooting

### Backend Won't Start
- Check if port 8080 is in use
- Verify MongoDB connection string
- Check Java version (must be 17+)

### Frontend Can't Connect to Backend
- Verify backend is running on port 8080
- Check CORS configuration
- Clear browser cache and try again

### MongoDB Connection Error
- Verify MongoDB Atlas URI
- Check network access whitelist
- Ensure IP address is whitelisted

### Port Already in Use
```bash
# Find and kill process on port 8080 (Windows)
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# For port 5173 (Windows)
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

---

## 🎯 Key Features Highlights

✨ **Automatic Conflict Detection** - Prevents double-booking of resources  
✨ **Real-time Notifications** - SMS and in-app updates  
✨ **Role-based Access** - Different permissions for different user types  
✨ **Full Workflow Management** - Complete lifecycle for bookings and tickets  
✨ **PDF Export** - Generate reports and documents  
✨ **Responsive UI** - Works on desktop and tablet  

---

## 🔄 Development Workflow

1. **Clone Repository**
   ```bash
   git clone https://github.com/diltan-codes/it3030-paf-2026-smart-campus-group08.git
   ```

2. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Changes**
   - Backend: Edit Java files in `src/main/java/`
   - Frontend: Edit React files in `frontend1/src/`

4. **Test Locally**
   - Run backend: `./mvnw spring-boot:run`
   - Run frontend: `npm run dev`

5. **Commit & Push**
   ```bash
   git add .
   git commit -m "description of changes"
   git push origin feature/your-feature-name
   ```

6. **Create Pull Request**
   - Push to GitHub
   - Create PR for review
   - Merge after approval

---

## 📞 Support

**Questions or Issues?**
- Check GitHub Issues: https://github.com/diltan-codes/it3030-paf-2026-smart-campus-group08/issues
- Review documentation in project root
- Contact team members via GitHub

---

## 📜 License & Academic Integrity

Campus Hub is developed as part of IT3030 PAF 2026 course at SLIIT.

✅ **Academic Integrity Maintained:**
- All code is original
- External libraries properly attributed
- Design patterns follow industry standards
- Code properly commented

---

**Status:** ✅ Ready for Development & Assessment  
**Version:** 0.0.1-SNAPSHOT  
**Last Updated:** April 10, 2026

*For detailed information, refer to `CAMPUS_HUB_PROJECT_OVERVIEW.md`*
