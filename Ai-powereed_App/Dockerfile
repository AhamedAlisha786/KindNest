# syntax=docker/dockerfile:1

# --- Stage 1: Build ---
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw
RUN ./mvnw dependency:go-offline -B

COPY src src
RUN ./mvnw clean package -DskipTests -B \
    && cp target/Ai-powereed_App-*.jar /tmp/ \
    && rm -f /tmp/*.original \
    && mv /tmp/Ai-powereed_App-*.jar /app/app.jar

# --- Stage 2: Runtime ---
FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

RUN addgroup -S spring && adduser -S spring -G spring \
    && chown -R spring:spring /app

COPY --from=build --chown=spring:spring /app/app.jar /app/app.jar

USER spring

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
