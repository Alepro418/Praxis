# 🚀 Praxis ERP/CRM

[![PHP Version](https://img.shields.io/badge/PHP-8.2-blue)](https://php.net)
[![Laravel Version](https://img.shields.io/badge/Laravel-11.x-red)](https://laravel.com)
[![React Version](https://img.shields.io/badge/React-18.x-61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-06B6D4)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-Proprietary-green)](LICENSE.md)

---

## 📖 Descripción

**Praxis ERP/CRM** es un sistema de gestión empresarial integral diseñado específicamente para el entorno venezolano. 

Combina **gestión de inventario, ventas, compras, recursos humanos, contabilidad y cumplimiento fiscal (SENIAT)** en una única plataforma moderna, segura y escalable. Su diseño de interfaz minimalista (tipo Apple/Instagram) y su arquitectura robusta permiten a cualquier empresa, desde pymes hasta grandes corporaciones, centralizar sus operaciones y tomar decisiones basadas en datos en tiempo real.

---

## ✨ Características Principales

- **Módulo de Inventario:** Multialmacén, lotes, fechas de vencimiento, trazabilidad.
- **Ventas y CRM:** Cotizaciones, pedidos, facturación electrónica (SENIAT) y gestión de clientes.
- **Compras y Proveedores:** Órdenes de compra, recepción, retenciones, histórico de precios.
- **Portal B2B:** Comunicación directa con proveedores dentro del sistema.
- **Contabilidad:** Plan de cuentas, asientos automáticos, cuentas por cobrar/pagar.
- **Cumplimiento Fiscal:** Libros de compras y ventas, declaraciones IVA/ISLR, formatos oficiales SENIAT.
- **Recursos Humanos:** Gestión de empleados, nómina, asistencia.
- **BI y Dashboards:** KPI, gráficos interactivos, análisis predictivo.
- **Seguridad y Auditoría:** Autenticación 2FA, RBAC granular, auditoría completa (Ley de Delitos Informáticos).

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Propósito |
|------|------------|-----------|
| **Backend** | Laravel 11 (PHP 8.2) | API RESTful, lógica de negocio, colas, eventos. |
| **Frontend** | React 18 + TypeScript | SPA interactiva, moderna y tipada. |
| **UI/UX** | Tailwind CSS + Headless UI + Radix UI | Diseño moderno, accesible y 100% personalizable. |
| **Base de Datos** | PostgreSQL 16 | Datos relacionales, UUIDs, soporte JSONB. |
| **Cache/Colas** | Redis | Alto rendimiento y tareas asíncronas. |
| **Contenerización** | Docker + Docker Compose | Entorno de desarrollo y producción estandarizado. |

---

## 📋 Prerrequisitos

- **Docker** y **Docker Compose** (Recomendado)
- *Opcional (sin Docker):* PHP 8.2+, Composer, Node.js 20+, PostgreSQL 16, Redis.

---

## ⚙️ Instalación y Configuración (Docker)

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/praxis-erp.git
cd praxis-erp

# 2. Copiar el archivo de variables de entorno
cp .env.example .env

# 3. Levantar los contenedores
docker-compose up -d

# 4. Instalar dependencias del backend
docker-compose exec backend composer install

# 5. Generar clave de aplicación y migrar base de datos
docker-compose exec backend php artisan key:generate
docker-compose exec backend php artisan migrate --seed

# 6. Instalar dependencias del frontend
docker-compose exec frontend npm install
docker-compose exec frontend npm run build

# 7. Acceder al sistema
# Frontend: http://localhost:3000
# API: http://localhost:8000/api/v1

Pruebas

# Backend (PHPUnit)
docker-compose exec backend php artisan test

# Frontend (Jest)
docker-compose exec frontend npm test

# End-to-End (Cypress)
docker-compose exec frontend npm run test:e2e

Estructura del Proyecto

La documentación completa de la arquitectura y estructura se encuentra en la carpeta /docs.

Requisitos Funcionales y No Funcionales

Arquitectura y Estructura de Carpetas

Diccionario de Datos

Contratos de API

Plan de Seguridad y Cumplimiento Legal

Decisiones de Arquitectura (ADR)

Roadmap y Gestión del Proyecto

Licencia

Este software es propiedad de [Nombre de tu Empresa] y está bajo una licencia propietaria. No está permitida su redistribución sin autorización expresa.

Para más información, consulta el archivo LICENSE.md y el Contrato de Licencia de Usuario Final.

Contacto y Soporte

Documentación Oficial: https://docs.praxis-erp.com

Soporte Técnico: soporte@tuempresa.com

Reporte de Incidencias: GitHub Issues

© 2026 [Nombre de tu Empresa]. Todos los derechos reservados.