# ============================================
# Praxis ERP/CRM - Frontend (React 18 + TypeScript)
# Imagen base: Node.js 20 Alpine (Ultraligera)
# ============================================
FROM node:20-alpine

# 1. Solo git (evita instalar python3 y g++ para ahorrar +220MB)
RUN apk add --no-cache git

# 2. Directorio de trabajo
WORKDIR /app

# 3. Copiar manifiestos si existen e instalar dependencias
COPY package*.json ./
RUN if [ -f "package-lock.json" ]; then \
        npm ci --legacy-peer-deps; \
    elif [ -f "package.json" ]; then \
        npm install --legacy-peer-deps; \
    fi

# 4. Copiar el resto del código fuente
COPY . .

# 5. Exponer puerto 3000 (alineado con docker-compose.yml)
EXPOSE 3000

# 6. Arrancar Vite escuchando en todas las interfaces y puerto 3000 exacto
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]
