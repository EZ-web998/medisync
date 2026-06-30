#!/bin/bash
# MediSync Development Setup Script (Linux/Mac)

set -e

echo "=== MediSync Development Setup ==="
echo ""

# Check prerequisites
command -v java >/dev/null 2>&1 || { echo "ERROR: Java JDK 17+ is required"; exit 1; }
command -v node >/dev/null 2>&1 || { echo "ERROR: Node.js 18+ is required"; exit 1; }
command -v mysql >/dev/null 2>&1 || { echo "WARNING: MySQL client not found in PATH"; }

# Setup environment
if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created .env from .env.example — please edit with your credentials"
fi

# Backend
echo ""
echo "--- Setting up Backend ---"
cd backend
./mvnw clean compile -q
echo "Backend compiled successfully"
cd ..

# Frontend
echo ""
echo "--- Setting up Frontend ---"
cd frontend
npm ci --silent
echo "Frontend dependencies installed"
cd ..

# Mobile
echo ""
echo "--- Setting up Mobile ---"
cd mobile
npm ci --silent
echo "Mobile dependencies installed"
cd ..

echo ""
echo "=== Setup complete! ==="
echo ""
echo "Start the backend:  cd backend && SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run"
echo "Start the frontend: cd frontend && npm start"
echo "Start the mobile:   cd mobile && npx expo start"
