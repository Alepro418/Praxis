# 🗺️ Hoja de Ruta del Proyecto (Roadmap) - Praxis ERP/CRM

**Inicio:** Agosto 2026  
**Duración Estimada:** 9 Sprints (2 semanas cada uno) = ~4.5 Meses

---

## Sprint 1: Configuración del Entorno y Autenticación (Semana 1-2)
**Objetivo:** Tener el esqueleto del proyecto funcionando con autenticación segura.
- Configuración de Docker (Laravel + PostgreSQL + Redis + React).
- Instalación de Laravel 11 y React con TypeScript.
- Implementación del modelo de `users`, `companies`, `branches`.
- Autenticación JWT (Login/Logout/Register) con Laravel Sanctum.
- Implementación de 2FA básico (Google Authenticator).
- Layout base del frontend (Sidebar, Header, Footer) con Tailwind CSS.

---

## Sprint 2: Módulo de Inventario (Base) (Semana 3-4)
**Objetivo:** CRUD completo de productos, categorías, marcas y almacenes.
- Tablas: `products`, `categories`, `brands`, `warehouses`.
- API para listar, crear, actualizar y eliminar productos.
- API para búsqueda y paginación de productos.
- Frontend: Vista de listado de productos con tabla responsive y filtros.
- Frontend: Formulario para creación/edición de productos.

---

## Sprint 3: Movimientos de Stock (Semana 5-6)
**Objetivo:** Trazabilidad de inventario (entradas, salidas, ajustes).
- Tabla: `stock_movements`.
- Lógica de negocio: Al recibir una orden de compra, se genera movimiento de entrada.
- API para registrar ajustes manuales de stock.
- Frontend: Historial de movimientos por producto.

---

## Sprint 4: Módulo de Compras y Proveedores (Semana 7-8)
**Objetivo:** Gestión de proveedores y órdenes de compra.
- Tablas: `suppliers`, `purchase_orders`, `purchase_order_items`.
- API para CRUD de proveedores.
- API para crear y enviar órdenes de compra.
- Frontend: Directorio de proveedores.
- Frontend: Formulario de órdenes de compra con selección de productos.

---

## Sprint 5: Módulo de Ventas y Clientes (Semana 9-10)
**Objetivo:** Facturación electrónica básica y gestión de clientes.
- Tablas: `customers`, `sales_invoices`, `sales_invoice_items`.
- Lógica de generación de número de control y QR (SENIAT).
- API para crear facturas (descuento de stock automático).
- Frontend: Registro de clientes.
- Frontend: Formulario de facturación con búsqueda de productos.

---

## Sprint 6: Módulo B2B (Portal de Proveedores) (Semana 11-12)
**Objetivo:** Comunicación fluida entre comprador y proveedor.
- Tablas: `supplier_portal_users`, `supplier_catalog`, `b2b_quotes`, `b2b_messages`.
- API para login de proveedores (JWT separado).
- API para que el proveedor vea sus OC asignadas y genere cotizaciones.
- API para mensajería en tiempo real (o polling).
- Frontend: Vista de proveedor (Login, Dashboard, Cotizar).
- Frontend: Bandeja de cotizaciones para el comprador.

---

## Sprint 7: Módulo Contabilidad y Fiscal (Semana 13-14)
**Objetivo:** Asientos contables automáticos y reportes fiscales.
- Tablas: `chart_of_accounts`, `accounting_entries`, `accounting_entry_lines`.
- Lógica: Eventos que generan asientos al facturar (Ventas) y al comprar.
- API para generar Libro de Compras y Libro de Ventas.
- Frontend: Panel de configuración de impuestos.
- Frontend: Exportación de reportes fiscales.

---

## Sprint 8: Módulo de Recursos Humanos (Básico) (Semana 15-16)
**Objetivo:** Gestión de empleados y nómina básica.
- Tablas: `employees`, `payrolls`, `payroll_items`.
- API para CRUD de empleados.
- API para calcular y registrar nómina mensual.
- Frontend: Directorio de empleados.
- Frontend: Generación de nómina.

---

## Sprint 9: Pruebas, Optimización y Lanzamiento (Semana 17-18)
**Objetivo:** Estabilizar el sistema y preparar el despliegue.
- Pruebas unitarias e integración (PHPUnit, Jest).
- Pruebas E2E con Cypress.
- Optimización de consultas (índices, caché Redis).
- Documentación técnica final (Swagger/OpenAPI).
- Despliegue en entorno de producción (VPS o AWS).
- Manual de usuario (capturas de pantalla).
- Capacitación al equipo de soporte.