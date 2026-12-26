# 🚀 Praxis ERP/CRM

[![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?logo=php&logoColor=white)](https://php.net)
[![Laravel](https://img.shields.io/badge/Laravel-11.x-FF2D20?logo=laravel&logoColor=white)](https://laravel.com)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%2B-4169E1?logo=postgresql&logoColor=white)](https://postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-Cache%20%26%20Colas-DC382D?logo=redis&logoColor=white)](https://redis.io)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docker.com)
[![Licencia](https://img.shields.io/badge/Licencia-Propietaria-green)](LICENSE.md)

**Versión:** 2.1 · **Fecha:** 2026-12-11

---

> [!IMPORTANT]
> **Estado del proyecto: fase de diseño.** Este repositorio contiene la documentación, los textos legales y la configuración inicial de Docker. El código de la aplicación aún no está incluido; las funciones descritas son las previstas.

## 📖 Descripción

**Praxis ERP/CRM** es una plataforma **SaaS B2B Multi-Tenant con arquitectura Offline-First**, diseñada para el entorno comercial y tributario de Venezuela (SENIAT).

Centraliza inventario, compras, ventas, contabilidad, recursos humanos y cumplimiento fiscal en un único sistema moderno, seguro y escalable, con una interfaz minimalista inspirada en Apple, Linear y Stripe. Permite a comercios, desde pequeñas y medianas empresas hasta grandes organizaciones, operar sin interrupciones aun sin conexión a internet y cumplir con la normativa fiscal vigente.

---

## 💎 Los 4 Pilares Diferenciales

### 1. 🧩 Onboarding Multisectorial Dinámico
Al registrarse, la empresa elige su rubro y Praxis adapta automáticamente reglas, categorías e inventario:

- **Rubros soportados:** `Farmacia`, `Panadería/Alimentos`, `Repuestos` y `Comercio General`.
- **Metadatos dinámicos (`JSONB`)** con índices GIN: cada sector define sus propios atributos de producto (principio activo y vencimiento en farmacia, compatibilidad de vehículo en repuestos, vida útil en alimentos) sin cambios de código.
- **Formularios dinámicos** que se renderizan según el sector manteniendo una experiencia visual consistente.

### 2. 🤝 Ecosistema B2B Integrado (Puente Comercio ↔ Proveedor)
- **Portal independiente** para proveedores, con autenticación y navegación propias.
- **Vinculación directa** entre empresas Praxis mediante `linked_company_id`: la orden de compra del comercio llega directamente al portal del proveedor.
- **Solicitudes, cotizaciones y mensajería transaccional** con trazabilidad y auditoría completas.

### 3. 🧾 Cumplimiento Fiscal Integral (SENIAT)
- **Operación bimoneda** (VES/USD) bajo la **tasa oficial BCV**, con la tasa congelada en cada documento emitido.
- **Desglose de exentos vs. base imponible** y cálculo automático de IVA.
- **Pagos mixtos** y **percepción de IGTF (3%)** sobre pagos en divisas.
- **Notas de Crédito y Notas de Débito** vinculadas a la factura original.
- **Adaptadores fiscales intercambiables:** **Imprentas Digitales** (Providencia **SNAT/2024/000102**) o **Máquinas Fiscales**.
- **Retenciones de IVA e ISLR** con comprobantes numerados y **archivos TXT quincenales** de retenciones (Providencia **SNAT/2025/000054**).
- **Libros de Compras y Ventas** listos para exportar.

### 4. 📶 Resiliencia Offline-First (PWA)
- **Punto de venta (POS)** instalable como PWA que sigue operando sin internet.
- **Almacenamiento local con IndexedDB (`Dexie.js`)**: catálogo, clientes, tasa vigente y documentos pendientes.
- **Sincronización idempotente** mediante `client_uuid`: los reintentos nunca duplican facturas ni movimientos de inventario.
- **Panel de contingencia fiscal** para regularizar documentos emitidos sin conexión.

---

## ✨ Características Principales

- **Inventario:** multialmacén, lotes, fechas de vencimiento, cantidades fraccionadas (`DECIMAL(15,4)`) y trazabilidad bimoneda.
- **Ventas y CRM:** facturación fiscal, pagos mixtos, notas de crédito/débito y gestión de clientes con datos sensibles protegidos (Blind Indexing).
- **Compras y Proveedores:** órdenes de compra, facturas de compra, recepción, retenciones e histórico de precios.
- **Portal B2B:** catálogo del proveedor, cotizaciones y mensajería.
- **Contabilidad:** plan de cuentas, asientos automáticos, cuentas por cobrar/pagar.
- **Cumplimiento Fiscal:** libros de compras y ventas, retenciones, formatos oficiales SENIAT.
- **Recursos Humanos:** empleados y nómina.
- **Seguridad y Auditoría:** autenticación con 2FA, RBAC granular, aislamiento multi-tenant y bitácora de auditoría inmutable (*append-only*) conforme a la Ley Especial contra los Delitos Informáticos.

---

## 🛠️ Arquitectura y Stack Tecnológico

| Capa | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Backend** | Laravel 11 (PHP 8.2+) + Laravel Sanctum | API RESTful, lógica de negocio, eventos y autenticación (Access + Refresh Tokens, 2FA). |
| **Frontend** | React 18 + TypeScript + Dexie.js | SPA/PWA tipada con almacenamiento local offline (IndexedDB) y cola de sincronización. |
| **UI/UX** | Tailwind CSS + Headless UI + Radix UI | Diseño moderno, accesible y totalmente personalizable. |
| **Base de Datos** | PostgreSQL 16 | Datos relacionales con UUIDs, `JSONB` con índices GIN y Row-Level Security (RLS) para aislamiento multi-tenant. |
| **Cache/Colas** | Redis + Laravel Horizon | Caché de alto rendimiento y procesamiento asíncrono de tareas con monitoreo. |
| **Infraestructura** | Docker + Docker Compose | Entornos de desarrollo y producción estandarizados. |

---

## 📋 Prerrequisitos

- **Docker** y **Docker Compose** (recomendado).
- *Opcional (sin Docker):* PHP 8.2+, Composer, Node.js 20+, PostgreSQL 16+ y Redis.

---

## ⚙️ Instalación Rápida (Docker)

> [!WARNING]
> Estos pasos describen la instalación prevista y **todavía no funcionan**: faltan el código en `src/` y el archivo `.env.example`.

```bash
# 1. Clonar el repositorio
git clone https://github.com/Alepro418/Praxis.git
cd Praxis

# 2. Copiar el archivo de variables de entorno
cp .env.example .env

# 3. Levantar los contenedores
docker-compose up -d

# 4. Instalar dependencias del backend
docker-compose exec backend composer install

# 5. Generar la clave de aplicación y migrar la base de datos
docker-compose exec backend php artisan key:generate
docker-compose exec backend php artisan migrate --seed

# 6. Instalar dependencias del frontend y compilar
docker-compose exec frontend npm install
docker-compose exec frontend npm run build
```

Una vez finalizado, accede al sistema:

- **Frontend:** http://localhost:3000
- **API:** http://localhost:8000/api/v1

---

## 🧪 Pruebas

```bash
# Backend (PHPUnit)
docker-compose exec backend php artisan test

# Frontend (Jest)
docker-compose exec frontend npm test

# End-to-End (Cypress)
docker-compose exec frontend npm run test:e2e
```

---

## 📚 Documentación Técnica

La documentación completa de la arquitectura, los requisitos y las decisiones del proyecto se encuentra en la carpeta [`/docs`](./docs).

| Área | Documento |
| :--- | :--- |
| **Requisitos** | [Requisitos Funcionales](./docs/01-requirements/functional-requirements.md) |
| | [Requisitos No Funcionales](./docs/01-requirements/non-functional-requirements.md) |
| **Arquitectura** | [Arquitectura del Sistema](./docs/02-architecture/architecture.md) |
| **Base de Datos** | [Diccionario de Datos](./docs/03-database/data-dictionary.md) |
| **API** | [Contratos de API](./docs/04-api-contracts/api-endpoints.md) |
| **Seguridad y Cumplimiento** | [Plan de Seguridad y Cumplimiento SENIAT](./docs/05-security-compliance/security-compliance-plan.md) |
| **Decisiones de Arquitectura** | [ADR-001: Stack Tecnológico](./docs/06-decisions/adr-001-use-laravel-react.md) |
| | [ADR-002: Modelo de Licencia](./docs/06-decisions/adr-002-license-model.md) |
| **Gestión del Proyecto** | [Hoja de Ruta (Roadmap)](./docs/07-project-management/roadmap.md) |
| | [Glosario de Términos](./docs/07-project-management/glossary.md) |
| **Diseño** | [Guía de Estilo UI/UX](./docs/08-ui-ux/ui-ux-guide.md) |

---

## 📄 Licencia y Propiedad Intelectual

Este software es propiedad intelectual de **Praxis ERP** (Lechería, Anzoátegui, Venezuela) y se distribuye bajo una **licencia propietaria**. No está permitida su copia, modificación ni redistribución sin autorización expresa y por escrito.

Para más información, consulta el archivo [LICENSE](LICENSE.md) y el Contrato de Licencia de Usuario Final.

---

## 📬 Contacto y Soporte

- **Documentación Oficial:** https://praxis-erp.com
- **Soporte Técnico:** soporte@praxis-erp.com
- **Reporte de Incidencias:** GitHub Issues del repositorio

---

© 2026 Praxis ERP. Todos los derechos reservados.
