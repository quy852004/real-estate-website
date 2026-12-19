# --- Giai đoạn 1: cài thư viện và build ---
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# --- Giai đoạn 2: chạy ---
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
COPY --chown=node:node --from=build /app ./
# seed = bản tin mẫu ban đầu; chỉ được chép vào ổ dữ liệu nếu ổ đó còn trống
RUN mkdir -p data public/uploads seed && cp data/listings.json seed/listings.json \
 && chown node:node data public/uploads seed
USER node
EXPOSE 3000
CMD ["sh", "-c", "[ -f data/listings.json ] || cp seed/listings.json data/listings.json; exec npm start -- -H 0.0.0.0"]
