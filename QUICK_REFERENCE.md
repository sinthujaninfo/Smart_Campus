# 🚀 MongoDB Backend - Quick Reference

## Instant Start
```bash
cd bookingmodule/bookingmodule
mvn clean install
mvn spring-boot:run
```
Server: `http://localhost:8080`

---

## API Endpoints (All Working ✅)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings` | List all bookings |
| PATCH | `/api/bookings/{id}/approve` | Approve booking |
| PATCH | `/api/bookings/{id}/reject` | Reject booking |
| PATCH | `/api/bookings/{id}/cancel` | Cancel booking |

---

## Quick Test
```bash
# Get all bookings
curl http://localhost:8080/api/bookings

# Create booking
curl -X POST http://localhost:8080/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"userId":41,"resourceId":18,"bookingDate":"2026-04-10","startTime":"09:00:00","endTime":"11:00:00","purpose":"Test","expectedAttendees":5}'

# Approve (replace ID)
curl -X PATCH http://localhost:8080/api/bookings/{ID}/approve

# Reject (replace ID)
curl -X PATCH http://localhost:8080/api/bookings/{ID}/reject \
  -H "Content-Type: application/json" \
  -d '{"reason":"Not available"}'

# Cancel (replace ID)
curl -X PATCH http://localhost:8080/api/bookings/{ID}/cancel
```

---

## MongoDB Details
- **URI:** `mongodb+srv://sanjeevansarmilan_db_user:kXPfUQGKcf04YebF@cluster0.nqbxzln.mongodb.net/booking_db`
- **Database:** `booking_db`
- **Collection:** `bookings`
- **Auth:** SCRAM-SHA-1

---

## Deployment

### Local Development
```bash
mvn spring-boot:run
```

### Production JAR
```bash
mvn clean package
java -jar target/bookingmodule-0.0.1-SNAPSHOT.jar
```

### Docker
```bash
mvn clean package
docker build -t booking-backend:latest .
docker run -p 8080:8080 booking-backend:latest
```

---

## Frontend Integration
No changes needed! Frontend works with:
- ✅ Same endpoint paths
- ✅ Same request/response formats
- ✅ Same validation rules
- ✅ Same error handling

---

## Troubleshooting

| Issue | Quick Fix |
|-------|-----------|
| Build fails | `mvn clean install` |
| Port in use | Change `server.port=8081` in `application.properties` |
| MongoDB error | Check internet, IP whitelist in Atlas |
| No bookings | Insert a booking first to create collection |
| Wrong URI | Verify `cluster0.nqbxzln` in `application.properties` |

---

## Verification
```bash
# Windows
verify-migration.bat

# Linux/Mac
bash verify-migration.sh
```

---

## Important Files
- `application.properties` - MongoDB URI config
- `Booking.java` - MongoDB document entity
- `BookingRepository.java` - MongoRepository interface
- `BookingService.java` - Business logic
- `BookingController.java` - REST endpoints

---

## Key Changes from MySQL
| Item | MySQL | MongoDB |
|------|-------|---------|
| ID | Long (1,2,3...) | String (ObjectId) |
| Driver | MySQL JDBC | MongoDB native driver |
| ORM | Hibernate JPA | Spring Data MongoDB |
| Schema | Rigid SQL | Flexible documents |

---

## Build Info
- **Framework:** Spring Boot 4.0.5
- **Java:** 17+
- **Maven:** 3.6+
- **Database:** MongoDB Atlas

---

## Logs Location
```
DEBUG: com.sliit.bookingmodule
INFO:  org.springframework.data.mongodb
```

Default appends to console. Configure in `application.properties`.

---

## Status: ✅ READY

All components verified. Backend is production-ready with MongoDB Atlas.

Next: Start the app and test endpoints!

🚀 **Ready to deploy!**
