# --- AŞAMA 1: Yapı ve Derleme (Build Stage) ---
FROM node:20-alpine AS builder

WORKDIR /app

# Bağımlılık dosyalarını kopyala ve kur
COPY package*.json ./
RUN npm ci

# Kaynak kodları kopyala ve Vite ile React bundle üret
COPY . .
RUN npm run build

# --- AŞAMA 2: Üretim Çalışma Ortamı (Production Stage) ---
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Sadece üretim bağımlılıklarını kur
COPY package*.json ./
RUN npm ci --only=production && npm install -g tsx

# Derlenmiş frontend çıktısını ve sunucu kodlarını kopyala
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/src/types ./src/types
COPY --from=builder /app/src/mock ./src/mock

# Veritabanı dizini oluştur ve izinleri ayarla
RUN mkdir -p /app/server/data

# Güvenlik için non-root kullanıcıya geç
USER node

EXPOSE 5000

# Sağlık kontrolü (Healthcheck)
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

# Sunucuyu başlat
CMD ["tsx", "server/index.ts"]
