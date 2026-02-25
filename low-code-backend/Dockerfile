# ── Stage 1: Node + Java runtime ─────────────────────────────────────────
FROM eclipse-temurin:17-jdk-jammy

# Install Node.js 20 on top of the JDK image
RUN apt-get update && apt-get install -y curl && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies first (layer cache)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy source
COPY . .

# Render injects PORT at runtime; default to 3001 locally
EXPOSE 3001

CMD ["node", "server.js"]
