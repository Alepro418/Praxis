# 📋 Requisitos Funcionales - Praxis ERP/CRM v2.0

**Versión:** 2.0  
**Fecha:** 2026-07-28  
**Estado:** Aprobado  
**Autor:** Equipo de Arquitectura Praxis

---

## 1. Introducción

Este documento describe los requisitos funcionales del sistema Praxis ERP/CRM. Cada requisito está identificado con un código único (RF-XXX) para facilitar su trazabilidad durante el desarrollo y las pruebas.

**Convenciones de Prioridad:**
- **Alta (A):** Crítico para el lanzamiento del MVP.
- **Media (M):** Importante para la versión 1.0, puede diferirse a versiones menores.
- **Baja (B):** Deseable para versiones futuras.

---

## 2. Módulo de Autenticación y Seguridad

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-AUTH-001** | El sistema debe permitir el inicio de sesión mediante correo electrónico y contraseña. | Alta |
| **RF-AUTH-002** | El sistema debe implementar autenticación de dos factores (2FA) vía Google Authenticator para usuarios con roles administrativos y financieros. | Alta |
| **RF-AUTH-003** | El sistema debe permitir la recuperación de contraseña mediante envío de enlace al correo electrónico registrado. | Media |
| **RF-AUTH-004** | El sistema debe bloquear el acceso después de 5 intentos fallidos de inicio de sesión consecutivos. | Alta |
| **RF-AUTH-005** | El sistema debe registrar en la tabla `audit_trail` todos los inicios de sesión (exitosos y fallidos) con IP y User-Agent. | Alta |
| **RF-AUTH-006** | El sistema debe permitir al usuario administrador gestionar roles y permisos (RBAC) de otros usuarios. | Alta |
| **RF-AUTH-007** | El sistema debe permitir que los usuarios del portal de proveedores inicien sesión con un flujo de autenticación separado (JWT independiente). | Alta |

---

## 3. Módulo de Empresas y Multitenencia

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-COMP-001** | El sistema debe permitir la creación de múltiples empresas (inquilinos) en una sola instancia. | Alta |
| **RF-COMP-002** | Los datos de cada empresa deben estar aislados (multitenencia), sin que un usuario de una empresa pueda ver datos de otra. | Alta |
| **RF-COMP-003** | El sistema debe permitir la creación de sucursales (`branches`) asociadas a una empresa. | Alta |
| **RF-COMP-004** | El sistema debe permitir la configuración de parámetros fiscales por empresa (RIF, régimen fiscal, número de autorización SENIAT). | Alta |

---

## 4. Módulo de Inventario

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-INV-001** | El sistema debe permitir el registro de productos con: código SKU, nombre, descripción, categoría, marca, unidad de medida, precio de entrada, precio de salida, stock mínimo y máximo. | Alta |
| **RF-INV-002** | El sistema debe permitir la gestión de categorías jerárquicas (categorías y subcategorías). | Media |
| **RF-INV-003** | El sistema debe permitir la gestión de múltiples almacenes (`warehouses`) por empresa y sucursal. | Alta |
| **RF-INV-004** | El sistema debe registrar todos los movimientos de stock (`stock_movements`) con trazabilidad: tipo de movimiento (entrada/salida/ajuste/transferencia), cantidad, costo unitario, lote y fecha de vencimiento. | Alta |
| **RF-INV-005** | El sistema debe calcular automáticamente el stock disponible al realizar una venta (salida) o una compra (entrada). | Alta |
| **RF-INV-006** | El sistema debe generar alertas (alarmas) cuando el stock de un producto caiga por debajo del mínimo configurado. | Alta |
| **RF-INV-007** | El sistema debe permitir la búsqueda de productos por nombre, código SKU o categoría. | Alta |
| **RF-INV-008** | El sistema debe permitir la exportación del inventario a formato CSV/Excel. | Media |

---

## 5. Módulo de Proveedores y Compras

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-PUR-001** | El sistema debe permitir el registro de proveedores con: RIF, razón social, contacto, teléfono, correo, dirección, condiciones de pago y porcentajes de retención (ISLR/IVA). | Alta |
| **RF-PUR-002** | El sistema debe permitir la creación de órdenes de compra con selección de productos, cantidades y precios. | Alta |
| **RF-PUR-003** | El sistema debe permitir el envío de órdenes de compra a los proveedores (cambio de estado a SENT). | Alta |
| **RF-PUR-004** | El sistema debe permitir la recepción de mercancía, actualizando automáticamente el stock y generando el movimiento de entrada. | Alta |
| **RF-PUR-005** | El sistema debe permitir el registro de facturas de compra con: número de factura, número de control SENIAT, base imponible, IVA, retenciones y total. | Alta |
| **RF-PUR-006** | El sistema debe calcular automáticamente las retenciones de ISLR e IVA según la configuración del proveedor. | Alta |
| **RF-PUR-007** | El sistema debe permitir generar el Libro de Compras mensual en formato CSV/Excel (estructura SENIAT). | Alta |
| **RF-PUR-008** | El sistema debe permitir la búsqueda de órdenes de compra por proveedor, fecha o estado. | Media |

---

## 6. Módulo de Ventas y Clientes

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-SAL-001** | El sistema debe permitir el registro de clientes con: RIF/Cédula, nombre, correo, teléfono, dirección y segmento (Premium, Regular, Ocasional). | Alta |
| **RF-SAL-002** | El sistema debe permitir la emisión de facturas electrónicas con los campos exigidos por el SENIAT: número de control, RIF del cliente, base imponible, IVA, total y código QR. | Alta |
| **RF-SAL-003** | El sistema debe generar automáticamente el número de control de la factura según la normativa SENIAT. | Alta |
| **RF-SAL-004** | El sistema debe generar un código QR para cada factura con los datos de la operación. | Alta |
| **RF-SAL-005** | El sistema debe permitir la anulación de facturas con registro del motivo y usuario. | Alta |
| **RF-SAL-006** | El sistema debe descontar automáticamente el stock de los productos al emitir una factura. | Alta |
| **RF-SAL-007** | El sistema debe permitir generar el Libro de Ventas mensual en formato CSV/Excel (estructura SENIAT). | Alta |
| **RF-SAL-008** | El sistema debe permitir la búsqueda de facturas por cliente, fecha, número de factura o número de control. | Media |
| **RF-SAL-009** | El sistema debe permitir la descarga de facturas en formato PDF y XML. | Alta |
| **RF-SAL-010** | El sistema debe permitir el registro de interacciones con clientes (llamadas, correos, reuniones) para el módulo CRM. | Media |

---

## 7. Módulo B2B y Portal de Proveedores

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-B2B-001** | El sistema debe permitir a los proveedores acceder a un portal web separado con autenticación propia. | Alta |
| **RF-B2B-002** | El proveedor debe poder visualizar las órdenes de compra asignadas a su empresa. | Alta |
| **RF-B2B-003** | El proveedor debe poder generar una cotización (`b2b_quote`) en respuesta a una orden de compra, ajustando precios y plazos de entrega. | Alta |
| **RF-B2B-004** | El comprador debe poder aceptar o rechazar la cotización del proveedor. | Alta |
| **RF-B2B-005** | El sistema debe permitir la comunicación (mensajería) entre comprador y proveedor asociada a una orden de compra (`b2b_messages`). | Alta |
| **RF-B2B-006** | El sistema debe notificar al proveedor por correo electrónico cuando se le asigne una nueva orden de compra. | Media |
| **RF-B2B-007** | El sistema debe notificar al comprador cuando el proveedor responda con una cotización o un mensaje. | Media |

---

## 8. Módulo de Contabilidad

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-ACC-001** | El sistema debe permitir la configuración del Plan de Cuentas (Catálogo de Cuentas) según el estándar venezolano. | Alta |
| **RF-ACC-002** | El sistema debe generar automáticamente asientos contables al emitir facturas de venta (débito a Clientes, crédito a Ingresos e IVA por Pagar). | Alta |
| **RF-ACC-003** | El sistema debe generar automáticamente asientos contables al registrar facturas de compra. | Alta |
| **RF-ACC-004** | El sistema debe verificar que todo asiento esté balanceado (suma de débitos = suma de créditos). | Alta |
| **RF-ACC-005** | El sistema debe permitir la consulta de asientos contables por fecha, tipo de documento o cuenta. | Media |

---

## 9. Módulo de Fiscal (SENIAT)

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-FIS-001** | El sistema debe permitir la configuración de tasas impositivas (IVA, ISLR, municipales) por período. | Alta |
| **RF-FIS-002** | El sistema debe generar el Libro de Compras en el formato requerido por el SENIAT. | Alta |
| **RF-FIS-003** | El sistema debe generar el Libro de Ventas en el formato requerido por el SENIAT. | Alta |
| **RF-FIS-004** | El sistema debe generar la declaración de IVA mensual con base en los libros de compras y ventas. | Alta |
| **RF-FIS-005** | El sistema debe almacenar el historial de reportes fiscales generados en la tabla `fiscal_reports`. | Alta |

---

## 10. Módulo de Recursos Humanos (Básico)

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-HR-001** | El sistema debe permitir el registro de empleados con: nombre, apellido, cédula, cargo, departamento, fecha de ingreso y salario. | Media |
| **RF-HR-002** | El sistema debe permitir el cálculo y registro de nóminas mensuales. | Media |
| **RF-HR-003** | El sistema debe permitir la gestión de conceptos de nómina (sueldo base, bonos, deducciones). | Media |

---

## 11. Módulo de Reportes y Dashboards

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-REP-001** | El sistema debe mostrar un dashboard con métricas clave: ventas del día, productos con stock crítico, facturas pendientes. | Alta |
| **RF-REP-002** | El sistema debe permitir generar reportes de ventas por período, producto y cliente. | Alta |
| **RF-REP-003** | El sistema debe permitir generar reportes de inventario (stock actual, productos agotados, productos con stock bajo). | Alta |
| **RF-REP-004** | El sistema debe permitir exportar todos los reportes a CSV, Excel y PDF. | Media |
| **RF-REP-005** | El sistema debe permitir visualizar gráficos interactivos (ventas por mes, productos más vendidos, etc.). | Media |

---

## 12. Módulo de Auditoría

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-AUD-001** | El sistema debe registrar en `audit_trail` todas las operaciones de creación, modificación y eliminación en las tablas críticas (productos, ventas, compras, usuarios, proveedores). | Alta |
| **RF-AUD-002** | El sistema debe almacenar en `audit_trail` la IP del usuario, el User-Agent y la acción realizada. | Alta |
| **RF-AUD-003** | El sistema debe almacenar en `audit_trail` los datos anteriores y posteriores a la modificación en formato JSON. | Alta |
| **RF-AUD-004** | El sistema debe permitir la consulta del historial de auditoría por usuario, tabla o rango de fechas. | Media |