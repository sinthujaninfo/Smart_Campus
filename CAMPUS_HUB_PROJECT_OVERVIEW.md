# Campus Hub - Smart Campus Operations Platform

## Project Overview

**Campus Hub** is a comprehensive smart campus management platform developed as part of IT3030 PAF 2026. It enables efficient resource management, booking coordination, incident ticketing, and real-time notifications for academic institutions.

**Repository:** it3030-paf-2026-smart-campus-group08  
**Owner:** diltan-codes  
**Current Version:** 0.0.1-SNAPSHOT  
**Status:** Active Development

---

## Architecture Overview

### Tech Stack

| Component | Technology |
|-----------|-----------|
| **Backend** | Java 17, Spring Boot 4.0.5 |
| **Frontend** | React 18.3, Vite, TypeScript |
| **Database** | MongoDB (Primary), MySQL (Optional) |
| **Authentication** | OAuth 2.0, JWT |
| **Notifications** | Real-time updates, SMS (Twilio) |
| **Build Tools** | Maven, npm |
| **CI/CD** | GitHub Actions |

---

## Core Features & Modules

### Module A: Facilities & Assets Catalogue
**Purpose:** Maintain and manage campus resources and facilities

- **Resource CRUD Operations**
  - Endpoints: `GET/POST/PUT/PATCH/DELETE /api/resources`
  - Create, read, update, and delete campus resources
  
- **Resource Metadata**
  - Type (e.g., Classroom, Laboratory, Auditorium, Meeting Room)
  - Capacity (number of people)
  - Location (campus building/area)
  - Availability window (operating hours)
  - Current status (Available, Maintenance, Offline)
  
- **Advanced Filtering**
  - Filter by resource type
  - Filter by minimum capacity
  - Filter by location
  - Filter by status

---

### Module B: Booking Management
**Purpose:** Handle resource reservations with conflict detection

- **Booking Workflow**
  - States: `PENDING` → `APPROVED` → `CANCELLED` or `REJECTED`
  - Full lifecycle management
  - Workflow state transitions with validation

- **Booking Operations**
  - Endpoints: `GET/POST/PATCH /api/bookings`
  - Create booking requests
  - Approve/reject bookings
  - Cancel existing bookings
  - View booking history

- **Conflict Detection**
  - Prevents overlapping bookings on same resource/time slot
  - Validates time window availability
  - Automatic conflict resolution notifications

- **Booking Filters**
  - Filter by user
  - Filter by booking status
  - Filter by date range

---

### Module C: Maintenance & Incident Ticketing
**Purpose:** Track and manage campus maintenance issues

- **Ticket Management**
  - Endpoints: `GET/POST/PATCH/DELETE /api/tickets`
  - Create incident reports
  - Assign to technician
  - Track resolution progress

- **Ticket Workflow States**
  - `OPEN` - New incident reported
  - `IN_PROGRESS` - Technician actively working
  - `RESOLVED` - Issue fixed, awaiting closure
  - `CLOSED` - Incident completed
  - `REJECTED` - Invalid/duplicate report

- **Ticket Features**
  - Description and categorization
  - Priority levels
  - Attachments (max 3 URLs/paths)
  - Comments with ownership rules
  - Technician assignment tracking

- **Comment Management**
  - Add comments to track progress
  - Ownership rules: Only ticket owner or admin can edit/delete
  - Timestamp and user tracking

---

### Module D: Notifications
**Purpose:** Keep users informed of system events

- **Notification System**
  - Endpoints: `GET/PATCH /api/notifications`
  - Real-time notification delivery
  - Mark notifications as read/unread

- **Notification Types**
  - **Booking Notifications**
    - Booking approved
    - Booking rejected
    - Booking confirmed
    - Booking cancelled
  
  - **Ticket Notifications**
    - Ticket created
    - Ticket assigned to technician
    - Ticket status changed
    - Comment added to ticket

- **Delivery Channels**
  - In-app notifications
  - SMS notifications (Twilio integration)
  - Email support (planned)

---

## Project Structure

```
campus-hub/
├── backend/
│   ├── src/main/java/com/sliit/bookingmodule/
│   │   ├── ai/                          # AI integration modules
│   │   ├── booking/                     # Booking service layer
│   │   ├── config/                      # Spring configuration
│   │   ├── controller/                  # REST controllers
│   │   ├── dto/                         # Data Transfer Objects
│   │   ├── entity/                      # MongoDB entities
│   │   ├── enums/                       # Enumerations (UserRole, etc.)
│   │   ├── exception/                   # Exception handling
│   │   ├── mysql/                       # MySQL optional persistence
│   │   ├── notifications/               # Notification service
│   │   │   └── sms/                     # SMS notification handlers
│   │   ├── repository/                  # MongoDB repositories
│   │   ├── service/                     # Business logic services
│   │   └── BookingmoduleApplication.java
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── src/test/java/
│   ├── pom.xml                          # Maven configuration
│   ├── mvnw/mvnw.cmd                    # Maven wrapper
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/                    # Authentication components
│   │   │   │   ├── AuthModal.tsx
│   │   │   │   └── LoginForm.tsx
│   │   │   └── Layout/                  # Layout components
│   │   │       ├── Header.tsx
│   │   │       ├── Layout.tsx
│   │   │       └── Sidebar.tsx
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx          # Auth state management
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx            # Main dashboard
│   │   │   ├── Tickets.tsx              # Ticket management
│   │   │   ├── AssignedTickets.tsx      # My assigned tickets
│   │   │   ├── CompletedTasks.tsx       # Task history
│   │   │   ├── Notifications.tsx        # Notification center
│   │   │   ├── Resources.tsx            # Resource catalog
│   │   │   ├── Reports.tsx              # Analytics & reports
│   │   │   ├── Users.tsx                # User management
│   │   │   └── LandingPage.tsx          # Home page
│   │   ├── services/
│   │   │   └── api.ts                   # API client
│   │   ├── legacy-booking/              # Previous booking UI (legacy)
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── index.html
│
├── .github/
│   └── workflows/
│       └── ci.yml                       # CI/CD pipeline
├── pom.xml                              # Root Maven config
├── README.md                            # Project documentation
├── CAMPUS_HUB_PROJECT_OVERVIEW.md      # This file
└── documentation/
    ├── API_DOCUMENTATION.md             # API reference
    ├── SETUP_GUIDE.md                   # Setup instructions
    └── OAUTH_SETUP.md                   # OAuth configuration

```

---

## Core Services

### Backend Services (`src/main/java/com/sliit/bookingmodule/service/`)

1. **BookingService** - Manages booking lifecycle and conflict detection
2. **ResourceService** - Handles resource catalog and availability
3. **TicketService** - Manages incident tickets and assignments
4. **NotificationService** - Sends notifications across channels
5. **UserRegistrationService** - User account management
6. **UserDirectoryService** - User lookup and profiles

### Controllers (`src/main/java/com/sliit/bookingmodule/controller/`)

- **BookingController** - `/api/bookings` endpoints
- **ResourceController** - `/api/resources` endpoints
- **TicketController** - `/api/tickets` endpoints
- **NotificationController** - `/api/notifications` endpoints

### Repositories (`src/main/java/com/sliit/bookingmodule/repository/`)

- BookingRepository
- ResourceRepository
- IncidentTicketRepository
- NotificationRepository
- UserRepository
- PasswordResetOtpRepository

---

## Data Models

### Booking Entity
```
Booking {
  id: ObjectId
  resourceId: String
  userId: String
  startTime: DateTime
  endTime: DateTime
  status: BookingStatus (PENDING, APPROVED, REJECTED, CANCELLED)
  purpose: String
  createdAt: DateTime
  updatedAt: DateTime
}
```

### Resource Entity
```
Resource {
  id: ObjectId
  name: String
  type: ResourceType
  capacity: Integer
  location: String
  availabilityStart: String (HH:mm)
  availabilityEnd: String (HH:mm)
  status: ResourceStatus (AVAILABLE, MAINTENANCE, OFFLINE)
  description: String
}
```

### IncidentTicket Entity
```
IncidentTicket {
  id: ObjectId
  title: String
  description: String
  reportedBy: String (userId)
  assignedTo: String (technicianId)
  status: TicketStatus (OPEN, IN_PROGRESS, RESOLVED, CLOSED, REJECTED)
  priority: PriorityLevel
  attachments: List<String> (max 3)
  comments: List<Comment>
  createdAt: DateTime
  updatedAt: DateTime
  resolvedAt: DateTime
}
```

### Notification Entity
```
Notification {
  id: ObjectId
  userId: String
  type: NotificationType
  title: String
  message: String
  relatedEntityId: String
  isRead: Boolean
  createdAt: DateTime
}
```

---

## API Endpoints Reference

### Resources
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/resources` | List all resources with filters |
| POST | `/api/resources` | Create new resource |
| GET | `/api/resources/{id}` | Get resource details |
| PUT | `/api/resources/{id}` | Update resource |
| PATCH | `/api/resources/{id}` | Partial update |
| DELETE | `/api/resources/{id}` | Delete resource |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bookings` | List bookings (with filters) |
| POST | `/api/bookings` | Create booking request |
| GET | `/api/bookings/{id}` | Get booking details |
| PATCH | `/api/bookings/{id}` | Update booking status |

### Tickets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tickets` | List tickets |
| POST | `/api/tickets` | Create ticket |
| GET | `/api/tickets/{id}` | Get ticket details |
| PATCH | `/api/tickets/{id}` | Update ticket |
| DELETE | `/api/tickets/{id}` | Delete ticket |
| POST | `/api/tickets/{id}/comments` | Add comment |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get user notifications |
| PATCH | `/api/notifications/{id}` | Mark as read/unread |

---

## Security & Authentication

### Implemented
- OAuth 2.0 Integration (JWT-based)
- Spring Security Configuration
- Role-Based Access Control (UserRole enum)
- Password Reset with OTP
- API endpoint protection

### User Roles
- ADMIN - Full system access
- TECHNICIAN - Can manage tickets, view resources
- STUDENT - Can book resources, submit tickets
- STAFF - Can book resources, manage department resources
- GUEST - Limited read-only access

### Security Notes
- OAuth 2.0 and advanced role-based security are in development
- Current authorization checks are basic and should be upgraded before final assessment
- JWT tokens are required for protected endpoints
- CORS configuration available for frontend-backend communication

---

## Database Configuration

### MongoDB (Primary)
- Connection string: `mongodb+srv://...` (configured in application.properties)
- Collections:
  - `bookings` - Booking records
  - `resources` - Resource catalog
  - `incident_tickets` - Ticket database
  - `notifications` - User notifications
  - `users` - User accounts

### MySQL (Optional)
- Profile-based activation available
- Used for optional persistence layer
- JPA/Hibernate integration configured

---

## Development Setup

### Prerequisites
- Java 17 or higher
- Node.js 22.0.0 or higher
- MongoDB Atlas account or local MongoDB instance
- Git

### Backend Setup
```bash
# Clone repository
git clone https://github.com/diltan-codes/it3030-paf-2026-smart-campus-group08.git

# Navigate to backend
cd campus-hub

# Configure MongoDB URI
# Edit: src/main/resources/application.properties
# Set: spring.data.mongodb.uri=your_mongodb_connection_string

# Start backend
./mvnw spring-boot:run
# Backend runs on http://localhost:8080
```

### Frontend Setup
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend runs on http://localhost:5173
```

### API Proxy Configuration
- Frontend proxies `/api` requests to `http://127.0.0.1:8080`
- Configure in `frontend/vite.config.ts` if needed

---

## Build & Deployment

### Build Backend
```bash
./mvnw clean package
# Output: target/bookingmodule-0.0.1-SNAPSHOT.jar
```

### Build Frontend
```bash
cd frontend
npm run build
# Output: dist/
```

### Docker Support
- Docker configuration available
- Build image: `docker build -t campus-hub:latest .`

### CI/CD Pipeline
- GitHub Actions workflow: `.github/workflows/ci.yml`
- Automatic testing and build on push to main branch
- Automated deployment on merge to main

---

## Key Technologies & Libraries

### Backend Dependencies
- **Spring Boot** - Application framework
- **Spring Data MongoDB** - MongoDB ORM
- **Spring Security** - Authentication & authorization
- **OAuth2 Resource Server** - JWT token validation
- **Twilio SDK** - SMS notifications
- **Lombok** - Reduce boilerplate code
- **MySQL Connector** - Optional MySQL support

### Frontend Dependencies
- **React** - UI framework
- **Vite** - Build tool (fast development)
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling framework
- **Axios** - HTTP client
- **React Router** - Client-side routing
- **jsPDF** - PDF export functionality
- **Date-fns** - Date utilities
- **Lucide React** - Icon library
- **React Hot Toast** - Toast notifications
- **React Hook Form** - Form management (implicit)

---

## Current Development Status

### ✅ Completed Features
- Module A: Resource catalog with CRUD and filtering
- Module B: Booking management with conflict detection
- Module C: Incident ticketing with assignment
- Module D: Notification system
- User authentication flow
- MongoDB integration
- API documentation
- CI/CD pipeline setup

### 🔄 In Progress
- Advanced OAuth 2.0 implementation
- Role-based access control refinement
- Email notification channel
- Advanced analytics dashboard
- Performance optimization

### 📋 Planned Features
- Mobile application (React Native)
- Real-time WebSocket notifications
- Advanced reporting and analytics
- AI-powered resource recommendation
- Integration with calendar systems (Google Calendar, Outlook)

---

## Team Contributions

| Role | Responsibilities |
|------|------------------|
| **Project Lead** | Architecture, MongoDB integration, API design |
| **Backend Developer** | Spring Boot services, database models |
| **Frontend Developer** | React components, UI/UX, state management |
| **DevOps Engineer** | Docker, CI/CD pipeline, deployment |
| **QA Engineer** | Testing, bug reporting, documentation |

---

## Testing

### Run Backend Tests
```bash
./mvnw test
```

### Run Frontend Tests
```bash
cd frontend
npm run typecheck
npm run lint
```

### Test Coverage
- Unit tests for services
- Integration tests for API endpoints
- Component tests for React components

---

## Documentation

- **API Documentation**: See `API_DOCUMENTATION.md`
- **Setup Guide**: See `SETUP_GUIDE.md`
- **OAuth Setup**: See `frontend/OAUTH_SETUP.md`
- **README**: Main project README with quick start

---

## Troubleshooting

### Common Issues

**MongoDB Connection Error**
- Verify MongoDB Atlas URI in `application.properties`
- Check network access whitelist
- Ensure credentials are correct

**Frontend Can't Connect to Backend**
- Verify backend is running on port 8080
- Check CORS configuration in Spring Boot
- Verify proxy settings in `vite.config.ts`

**Build Failures**
- Clear Maven cache: `./mvnw clean`
- Clear npm cache: `npm cache clean --force`
- Ensure correct Java/Node versions installed

---

## Support & Resources

- **GitHub Repository**: https://github.com/diltan-codes/it3030-paf-2026-smart-campus-group08
- **Issue Tracking**: GitHub Issues
- **Documentation**: Project docs folder
- **Contact**: Team members via GitHub

---

## License & Academic Integrity

This project is developed as part of the IT3030 PAF 2026 course. All code follows academic integrity guidelines:
- All work is original
- External libraries properly attributed
- Code comments document complex logic
- Design patterns follow industry standards

---

**Last Updated:** April 10, 2026  
**Version:** 1.0  
**Status:** Active Development
