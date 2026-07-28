# ============================================
# Praxis ERP/CRM - Frontend (React 18 + TypeScript)
# ============================================
# Imagen base: Node.js 20 Alpine (ligera)
# ============================================

FROM node:20-alpine

# ============================================
# 1. Instalación de dependencias del sistema
# ============================================
RUN apk add --no-cache \
    git \
    python3 \
    make \
    g++

# ============================================
# 2. Configuración del directorio de trabajo
# ============================================
WORKDIR /app

# ============================================
# 3. Copia de archivos de configuración
# ============================================
COPY package*.json ./
COPY vite.config.ts ./
COPY tailwind.config.js ./
COPY tsconfig.json ./

# ============================================
# 4. Instalación de dependencias de Node
# ============================================
RUN npm ci --legacy-peer-deps

# ============================================
# 5. Copia del código fuente (el resto)
# ============================================
COPY . .

# ============================================
# 6. Puerto expuesto (Vite por defecto usa 3000)
# ============================================
EXPOSE 3000

# ============================================
# 7. Comando de inicio (servidor de desarrollo Vite)
# ============================================
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]