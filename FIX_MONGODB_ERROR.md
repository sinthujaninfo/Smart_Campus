# 🔧 MongoDB Connection Error - Fix Guide

## Error Details
```
Connection refused: getsockopt to localhost:27017
Timed out while waiting for a server that matches ReadPreferenceServerSelector
```

**Cause:** Spring Boot is trying to connect to local MongoDB (port 27017) instead of MongoDB Atlas.

**Solution:** Clean rebuild with proper configuration reading.

---

## ✅ Step-by-Step Fix

### Step 1: Stop Current Application
```bash
# If running, press Ctrl+C in your terminal
# Then kill all Java processes:

# Windows Command Prompt (Admin):
taskkill /IM java.exe /F

# Or PowerShell:
Get-Process java | Stop-Process -Force
```

### Step 2: Verify Configuration File
The `application.properties` file should contain:
```properties
spring.data.mongodb.uri=mongodb+srv://sanjeevansarmilan_db_user:kXPfUQGKcf04YebF@cluster0.nqbxzln.mongodb.net/booking_db?retryWrites=true&w=majority
```

✅ This is now configured correctly in your project.

### Step 3: Clean Build
```bash
cd bookingmodule\bookingmodule

# Remove all compiled files and cache
mvn clean

# Delete everything in target folder
rmdir /s /q target

# Full rebuild
mvn compile
```

### Step 4: Start Application with DEBUG Logging
```bash
mvn spring-boot:run
```

Look for these lines in console output:
```
INFO Bootstrapping Spring Data MongoDB repositories
INFO Registering Spring Data MongoDB MongoRepository beans
INFO MongoDB configuration loaded from:
  URI: mongodb+srv://sanjeevansarmilan_db_user:***@cluster0.nqbxzln.mongodb.net/booking_db
```

If you see these ✅, connection is configured correctly.

### Step 5: Test Connection
```bash
curl http://localhost:8080/api/bookings
```

**Expected response:** `[]` (empty array) or list of bookings ✅

---

## 🔍 Diagnostic Checks

### Is Your Server Running?
```bash
# Test if port 8080 is listening
netstat -an | findstr :8080

# Should show: TCP    0.0.0.0:8080    LISTENING
```

### Is MongoDB Atlas Accessible?
```bash
# Test MongoDB URI directly
# Install MongoDB Client if needed, then:
mongosh "mongodb+srv://sanjeevansarmilan_db_user:kXPfUQGKcf04YebF@cluster0.nqbxzln.mongodb.net/booking_db"

# If it connects, ✅ MongoDB Atlas is reachable
```

### Check Application.properties Location
```bash
cd bookingmodule\bookingmodule
dir src\main\resources\application.properties

# Should exist and contain MongoDB URI
```

### Verify Maven POM Configuration
```bash
# Check that pom.xml has Spring Data MongoDB dependency:
findstr /I "spring-boot-starter-data-mongodb" pom.xml

# Should return:
# <artifactId>spring-boot-starter-data-mongodb</artifactId>
```

---

## 🚨 If Problem Persists

### Option A: Check for Multiple Configuration Files
```bash
# There might be another application.properties somewhere:
dir /s application.properties

# Check all found files for MongoDB configuration
```

### Option B: Force Configuration with JVM Parameter
```bash
cd bookingmodule\bookingmodule
java -Dspring.data.mongodb.uri="mongodb+srv://sanjeevansarmilan_db_user:kXPfUQGKcf04YebF@cluster0.nqbxzln.mongodb.net/booking_db?retryWrites=true&w=majority" -jar target/bookingmodule-0.0.1-SNAPSHOT.jar
```

### Option C: Verify Cluster Connection Directly
```bash
# Test if you can reach the cluster at all:
ping cluster0.nqbxzln.mongodb.net

# Should get responses (✅ network connectivity OK)
```

### Option D: Check MongoDB Atlas IP Whitelist
1. Go to MongoDB Atlas → cluster0 → Network Access
2. Verify your IP address is whitelisted
3. Or add: 0.0.0.0/0 (allow all - for testing only)

---

## 📋 Complete Fresh Start Procedure

If still not working, try complete reset:

```bash
cd bookingmodule\bookingmodule

# 1. Clean everything
mvn clean

# 2. Delete target
rmdir /s /q target

# 3. Delete build artifacts
del mvnw.cmd
del mvnw

# 4. Full rebuild (download all deps again)
mvn install

# 5. Package with tests skipped
mvn package -DskipTests

# 6. Run the JAR directly
java -jar target\bookingmodule-0.0.1-SNAPSHOT.jar
```

---

## ✅ What Should Happen

### Before Fix (Current)
```
❌ Exception opening socket to localhost:27017
❌ Connection refused: getsockopt
❌ Timed out waiting for MongoDB server
```

### After Fix
```
✅ INFO Bootstrapping Spring Data MongoDB repositories
✅ INFO Database default selected for object mapping
✅ INFO Spring Boot app started successfully on port 8080
✅ INFO Mongo Diagnostics: { serverVersion: "..." }
```

---

## 🔧 Updated Configuration

I've updated your `application.properties` to include additional MongoDB logging:

```properties
# Now includes DEBUG level logging for MongoDB configuration
logging.level.org.springframework.boot.autoconfigure.mongo=DEBUG
```

This will show:
- When MongoDB URI is being read ✅
- What URI is being used ✅
- Connection attempt details ✅

---

## 🧪 Quick Test After Fix

Once application starts:

```bash
# Test 1: Health check
curl http://localhost:8080/api/bookings

# Test 2: Create booking
curl -X POST http://localhost:8080/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"userId":41,"resourceId":18,"bookingDate":"2026-04-15","startTime":"09:00:00","endTime":"11:00:00","purpose":"Test","expectedAttendees":5}'

# Test 3: Get all bookings
curl http://localhost:8080/api/bookings
```

All should return valid JSON responses ✅

---

## 📞 If Still Having Issues

1. **Verify MongoDB Atlas is running:**
   - Login to MongoDB Atlas console
   - Check cluster0 status (should be green)
   - Check Network Access whitelist includes your IP

2. **Check logs for actual error:**
   - Look for the actual exception message
   - Share that message for specific fix

3. **Verify Spring Boot version:**
   ```bash
   mvn -version
   ```
   Should be Maven 3.6+ and Java 17+

4. **Try alternate connection method:**
   - Use connection string from MongoDB Atlas (copy-paste)
   - Ensure no special characters in password need escaping

---

## 🎯 Quick Checklist

- [ ] Stopped previous application (Ctrl+C)
- [ ] Cleaned build (`mvn clean`)
- [ ] Verified application.properties exists
- [ ] Verified MongoDB URI is in properties
- [ ] Built fresh (`mvn compile`)
- [ ] Started app (`mvn spring-boot:run`)
- [ ] Saw "started successfully" in logs
- [ ] Tested endpoint (`curl http://localhost:8080/api/bookings`)
- [ ] Got valid JSON response

**All checked?** → Connection should be fixed! ✅

---

## 🚀 You're Ready!

Once you see the "started successfully" message and the API responds, your backend is connected to MongoDB Atlas!

Run the exact commands below:
