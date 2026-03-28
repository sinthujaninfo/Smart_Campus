# Campus Hub - IT3030 PAF 2026

**Campus Hub** is a comprehensive smart campus management platform for resource bookings, incident ticketing, and real-time notifications.

Spring Boot REST API + React web application for smart campus operations.

## Tech Stack

- Backend: Java 17, Spring Boot, MongoDB
- Frontend: React (Vite), TypeScript
- CI: GitHub Actions

## Implemented Modules

### Module A - Facilities & Assets Catalogue
- Resource CRUD endpoints (`/api/resources`)
- Resource metadata: type, capacity, location, availability window, status
- Resource filter support (`type`, `minCapacity`, `location`, `status`)

### Module B - Booking Management
- Booking CRUD workflow endpoints (`/api/bookings`)
- Workflow states: `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`
- Conflict detection for overlapping bookings on same resource/time slot
- Booking filters by user and status

### Module C - Maintenance & Incident Ticketing
- Ticket endpoints (`/api/tickets`)
- Workflow states: `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`, `REJECTED`
- Assignment to technician
- Attachments (max 3 string paths/URLs)
- Ticket comments with ownership rules (owner or admin can edit/delete)

### Module D - Notifications
- Notification endpoints (`/api/notifications`)
- Notifications generated for booking updates and ticket updates/comments

## Project Structure

- `src/main/java/com/sliit/bookingmodule` - Spring Boot backend
- `frontend1` - React client app
- `.github/workflows/ci.yml` - CI build workflow

## Prerequisites

- Java 17+
- Node.js 22+
- MongoDB Atlas (or local MongoDB)

## Run Backend

1. Configure MongoDB URI in `src/main/resources/application.properties`
2. Start backend:

```bash
./mvnw spring-boot:run
```

Backend runs on `http://localhost:8080`.

## Run Frontend

```bash
cd frontend1
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.
API calls are proxied from `/api` to backend `http://127.0.0.1:8080`.

## Key Endpoints

- `GET/POST/PUT/PATCH/DELETE /api/resources`
- `GET/POST/PATCH /api/bookings`
- `GET/POST/PATCH/DELETE /api/tickets`
- `GET/PATCH /api/notifications`

## Notes

- OAuth 2.0 and advanced role-based security are not yet fully integrated.
- Current authorization checks are minimal and should be upgraded before final viva.

For detailed project documentation, see `CAMPUS_HUB_PROJECT_OVERVIEW.md`
