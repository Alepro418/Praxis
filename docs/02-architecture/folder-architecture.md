# 📐 Praxis ERP/CRM - Arquitectura y Diccionario de Datos

**Versión:** 2.0  
**Fecha:** 2026-07-22  
**Base de Datos:** PostgreSQL 16+  
**Framework Backend:** Laravel 11 (PHP 8.2)  
**Framework Frontend:** React 18 + TypeScript + Tailwind CSS  

---

## 1. 📂 ESTRUCTURA DE CARPETAS DEL PROYECTO

### Backend (Laravel - DDD / Clean Architecture)

```text
app/
├── Console/
│   └── Commands/                        # Comandos Artisan (ej. procesos fiscales, sincronización)
├── Exceptions/                          # Excepciones personalizadas del dominio
├── Http/
│   ├── Controllers/
│   │   ├── Api/
│   │   │   └── V1/
│   │   │       ├── Auth/                # Autenticación de usuarios internos
│   │   │       ├── Inventory/           # Productos, Categorías, Marcas, Movimientos
│   │   │       ├── Sales/               # Clientes, Facturas Electrónicas, CRM
│   │   │       ├── Purchasing/          # Proveedores, Órdenes de Compra (Interno)
│   │   │       ├── Fiscal/              # Libros, Retenciones, Reportes SENIAT
│   │   │       ├── Accounting/          # Plan de cuentas, Asientos
│   │   │       └── SupplierPortal/      # 🆕 MÓDULO B2B (Autenticación y acciones de proveedores)
│   │   │           ├── AuthController.php
│   │   │           ├── OrderController.php
│   │   │           ├── QuoteController.php
│   │   │           └── MessageController.php
│   │   └── Web/                         # Landing page o paneles legacy
│   ├── Middleware/                      # Middlewares personalizados (ej. VerifySupplier)
│   └── Requests/                        # Form Requests (validaciones)
├── Models/                              # Modelos de Eloquent (relaciones y atributos)
├── Repositories/
│   ├── Contracts/                       # Interfaces (ej. ProductRepositoryInterface)
│   └── Eloquent/                        # Implementaciones concretas
├── Services/                            # Lógica de negocio pura (Casos de uso)
│   ├── Inventory/
│   ├── Sales/
│   ├── Purchasing/
│   ├── Fiscal/
│   ├── Accounting/
│   └── B2B/                             # 🆕 Lógica de negocio para el portal de proveedores
│       ├── QuoteService.php
│       └── MessagingService.php
├── DTOs/                                # Data Transfer Objects (tipados)
│   ├── Inventory/
│   ├── Sales/
│   └── B2B/
├── Events/                              # Eventos de dominio (ej. OrderConfirmed)
├── Listeners/                           # Manejadores de eventos (ej. NotifySupplier)
├── Jobs/                                # Tareas asíncronas (colas Redis)
└── Mail/                                # Clases para correos electrónicos

### Frontend (React / TypeScript)

src/
├── api/                                 # Clientes HTTP (Axios) y endpoints (React Query)
│   ├── auth/
│   ├── inventory/
│   ├── sales/
│   ├── purchasing/
│   ├── fiscal/
│   └── b2b/                             # 🆕 Módulo B2B
│       ├── quotes.ts
│       ├── orders.ts
│       └── messages.ts
├── assets/                              # Imágenes, iconos, fuentes (SVG)
├── components/
│   ├── ui/                              # Componentes atómicos (Botones, Inputs, Modales) - Headless UI + Radix
│   ├── layout/                          # Sidebar, Header, Footer
│   └── modules/                         # Feature-based
│       ├── Dashboard/
│       ├── Inventory/
│       ├── Sales/
│       ├── Purchasing/
│       │   ├── Internal/                # Vistas para el comprador (gestión de OC)
│       │   └── SupplierPortal/          # 🆕 Vistas para el proveedor (login, dashboard, cotizaciones)
│       ├── Fiscal/
│       └── Accounting/
├── config/                              # Variables de entorno y configuración global
├── hooks/                               # Custom Hooks (useAuth, useB2B)
├── lib/                                 # Configuración de librerías (React Query, Axios interceptors)
├── routes/                              # Definición de rutas (React Router)
├── store/                               # Zustand (estado global: usuario, empresa, notificaciones)
├── types/                               # Interfaces y tipos de TypeScript (globales)
└── utils/                               # Helpers (formateo de moneda, validación de RIF, cálculos fiscales)