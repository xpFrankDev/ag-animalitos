# Etapa de compilación y tareas de inicialización (migraciones y semilla).
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Esta etapa conserva las dependencias de desarrollo para ejecutar TypeORM.
FROM build AS runner

# Imagen mínima que ejecuta únicamente la API compilada.
FROM node:22-alpine AS production
WORKDIR /app
# Alpine no incluye las zonas horarias; sin tzdata el contenedor ignora TZ.
RUN apk add --no-cache tzdata
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/main"]
