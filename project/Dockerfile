# Multi-stage build for Order Management System

# Stage 1: Build Backend
FROM maven:3.9-openjdk-17-slim AS backend-build
WORKDIR /app/backend
COPY order-service/pom.xml .
RUN mvn dependency:go-offline -B
COPY order-service/src ./src
RUN mvn clean package -DskipTests

# Stage 2: Build Frontend
FROM node:18-alpine AS frontend-build
WORKDIR /app/frontend
COPY order-ui/package*.json ./
RUN npm ci --only=production
COPY order-ui/ .
RUN npm run build

# Stage 3: Runtime
FROM openjdk:17-jre-slim

# Install necessary packages
RUN apt-get update && apt-get install -y \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Create app directory
WORKDIR /app

# Copy backend JAR
COPY --from=backend-build /app/backend/target/order-service-1.0.0.jar app.jar

# Copy frontend build (for serving static files if needed)
COPY --from=frontend-build /app/frontend/build ./static

# Create non-root user
RUN groupadd -r appuser && useradd -r -g appuser appuser
RUN chown -R appuser:appuser /app
USER appuser

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/actuator/health || exit 1

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]