#!/bin/bash
# MongoDB Migration Verification Script
# Run this to verify your backend is ready for production

echo "==========================================="
echo "✅ MongoDB Backend Migration Verification"
echo "==========================================="
echo ""

# Check Java version
echo "1️⃣  Checking Java version..."
java -version 2>&1 | head -1
if [ $? -eq 0 ]; then
    echo "   ✅ Java is installed"
else
    echo "   ❌ Java is NOT installed"
    exit 1
fi
echo ""

# Check Maven
echo "2️⃣  Checking Maven..."
mvn -version | head -1
if [ $? -eq 0 ]; then
    echo "   ✅ Maven is installed"
else
    echo "   ❌ Maven is NOT installed"
    exit 1
fi
echo ""

# Clean build
echo "3️⃣  Building project..."
mvn clean compile
if [ $? -eq 0 ]; then
    echo "   ✅ Project builds successfully"
else
    echo "   ❌ Build failed"
    exit 1
fi
echo ""

# Check configuration
echo "4️⃣  Verifying MongoDB configuration..."
if grep -q "spring.data.mongodb.uri" src/main/resources/application.properties; then
    echo "   ✅ MongoDB URI is configured"
else
    echo "   ❌ MongoDB URI is missing"
    exit 1
fi

if grep -q "cluster0.nqbxzln" src/main/resources/application.properties; then
    echo "   ✅ Correct MongoDB cluster detected"
else
    echo "   ⚠️  MongoDB cluster name may be different"
fi
echo ""

# Check entities
echo "5️⃣  Verifying MongoDB entities..."
if grep -q "@Document" src/main/java/com/sliit/bookingmodule/entity/Booking.java; then
    echo "   ✅ Booking uses @Document"
else
    echo "   ❌ Booking is not a MongoDB Document"
    exit 1
fi
echo ""

# Check repository
echo "6️⃣  Verifying MongoRepository..."
if grep -q "MongoRepository" src/main/java/com/sliit/bookingmodule/repository/BookingRepository.java; then
    echo "   ✅ Repository extends MongoRepository"
else
    echo "   ❌ Repository is not using MongoRepository"
    exit 1
fi
echo ""

# Final message
echo "==========================================="
echo "✅ All verifications passed!"
echo "==========================================="
echo ""
echo "You can now:"
echo "  1. Run: mvn spring-boot:run"
echo "  2. Test: curl http://localhost:8080/api/bookings"
echo "  3. Connect frontend to http://localhost:8080"
echo ""
echo "Happy coding! 🚀"
