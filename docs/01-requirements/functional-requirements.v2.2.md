# 📋 Requisitos Funcionales - Praxis ERP/CRM v2.2

**Versión:** 2.2  
**Fecha:** 2026-12-26  
**Estado:** Borrador pendiente de aprobación (base: 2.1 aprobada)  
**Autor:** Equipo de Arquitectura Praxis

---

## Changelog 2.2

| Sección | Cambio | Ref. |
| :--- | :--- | :--- |
| 2 | RF-AUTH-005: valores de `actor_type` explícitos. RF-AUTH-007: refresh, logout y `/auth/me` explícitos. | A-002, OQ-004 |
| 5-6 | RF-SAL-011: alícuotas remiten a la enumeración; RF-SAL-012 nombra `POST /pos/sync`. | OQ-011, A-005 |
| 6 | `[NUEVO]` RF-SAL-013 (reintento de fiscalización) y RF-SAL-014 (webhooks fiscales). | A-004 |
| 7 | RF-B2B-005: enumeración `sender_type`. | A-002 |
| 9 | `[NUEVO]` RF-FIS-007 (consulta de tasas BCV). | A-004 |
| 13 | Nueva verificación de encoding. No se encontró texto corrupto y no se alteraron nombres técnicos. | A-001 |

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
| **RF-AUTH-005** | El sistema debe registrar en la tabla `audit_trail` todos los inicios de sesión (exitosos y fallidos) con IP, User-Agent y `actor_type` (`USER`, `SUPPLIER_USER`, `SYSTEM`). | Alta |
| **RF-AUTH-006** | El sistema debe permitir al usuario administrador gestionar roles y permisos (RBAC) de otros usuarios. | Alta |
| **RF-AUTH-007** | El sistema debe implementar autenticación mediante **Laravel Sanctum** utilizando Access Tokens de corta duración combinados con Refresh Tokens rotativos, manteniendo un guard y flujo de autenticación independiente para los usuarios del portal de proveedores (`supplier_portal_users`). Incluye la rotación (`/auth/refresh`, `/supplier/refresh`), el cierre de sesión (`/auth/logout`) y la consulta de la sesión activa (`/auth/me`). | Alta |

---

## 3. Módulo de Empresas y Multitenencia

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-COMP-001** | El sistema debe permitir la creación de múltiples empresas (inquilinos) en una sola instancia. | Alta |
| **RF-COMP-002** | Los datos de cada empresa deben estar aislados (multitenencia), sin que un usuario de una empresa pueda ver datos de otra. | Alta |
| **RF-COMP-003** | El sistema debe permitir la creación de sucursales (`branches`) asociadas a una empresa. | Alta |
| **RF-COMP-004** | El sistema debe permitir la configuración de parámetros fiscales por empresa (RIF, régimen fiscal, número de autorización SENIAT). | Alta |
| **RF-COMP-005** | **Onboarding Multisectorial Dinámico:** El sistema debe permitir configurar durante el alta o administración de cada empresa su rubro comercial (`industry_sector`: `PHARMACY`, `BAKERY`, `AUTO_PARTS`, `GENERAL`), el esquema dinámico de atributos personalizados (`sector_schema` en `JSONB`) y su modalidad de emisión fiscal (`fiscal_provider`: `DIGITAL_PRINTER` o `FISCAL_MACHINE`). | Alta |

---

## 4. Módulo de Inventario

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-INV-001** | El sistema debe permitir el registro de productos con: código SKU, nombre, descripción, categoría, marca, unidad de medida, precios, indicador de exención de IVA (`is_tax_exempt`), atributos dinámicos según sector (`custom_attributes` en `JSONB`), y stock mínimo/máximo con soporte de precisión decimal (`DECIMAL(15,4)`) para venta por peso o volumen. | Alta |
| **RF-INV-002** | El sistema debe permitir la gestión de categorías jerárquicas (categorías y subcategorías). | Media |
| **RF-INV-003** | El sistema debe permitir la gestión de múltiples almacenes (`warehouses`) por empresa y sucursal. | Alta |
| **RF-INV-004** | El sistema debe registrar todos los movimientos de stock (`stock_movements`) con trazabilidad completa: tipo de movimiento (`IN`, `OUT`, `ADJUSTMENT`, `TRANSFER`), cantidad fraccionada (`DECIMAL(15,4)`), costos unitarios bimoneda (`unit_cost_ves` y `unit_cost_ref` en `USD`/`EUR` con `currency_code` y `exchange_rate` tasa BCV), lote y fecha de vencimiento. | Alta |
| **RF-INV-005** | El sistema debe calcular automáticamente el stock disponible al realizar una venta (salida) o una compra (entrada). | Alta |
| **RF-INV-006** | El sistema debe generar alertas (alarmas) cuando el stock de un producto caiga por debajo del mínimo configurado. | Alta |
| **RF-INV-007** | El sistema debe permitir la búsqueda de productos por nombre, código SKU, categoría o atributos dinámicos (`JSONB`). | Alta |
| **RF-INV-008** | El sistema debe permitir la exportación del inventario a formato CSV/Excel. | Media |

---

## 5. Módulo de Proveedores y Compras

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-PUR-001** | El sistema debe permitir el registro de proveedores con: RIF, razón social, contacto, teléfono, correo, dirección, condiciones de pago y porcentajes de retención (ISLR/IVA). | Alta |
| **RF-PUR-002** | El sistema debe permitir la creación de órdenes de compra con selección de productos, cantidades fraccionadas (`DECIMAL(15,4)`) y precios. | Alta |
| **RF-PUR-003** | El sistema debe permitir el envío de órdenes de compra a los proveedores (cambio de estado a `SENT`). | Alta |
| **RF-PUR-004** | El sistema debe permitir la recepción de mercancía (total o parcial), actualizando automáticamente el stock y generando el movimiento de entrada. | Alta |
| **RF-PUR-005** | El sistema debe permitir el registro de facturas de compra discriminando el **Monto Exento (`exempt_amount`)**, base imponible (`base_amount`), IVA, retenciones y total, vinculando automáticamente a proveedores que ya operen como inquilinos en Praxis mediante `linked_company_id` (Puente B2B). | Alta |
| **RF-PUR-006** | El sistema debe calcular automáticamente las retenciones de ISLR e IVA según la configuración fiscal del proveedor y emitir el Comprobante de Retención oficial con correlativo estricto en formato `AAAAMM00000001` (`retention_voucher_number`). | Alta |
| **RF-PUR-007** | El sistema debe permitir generar el Libro de Compras mensual en formato CSV/Excel (estructura SENIAT). | Alta |
| **RF-PUR-008** | El sistema debe permitir la búsqueda de órdenes de compra por proveedor, fecha o estado. | Media |

---

## 6. Módulo de Ventas y Clientes

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-SAL-001** | El sistema debe permitir el registro de clientes con: RIF/Cédula (con índice ciego `ci_rif_hash`), nombre, correo, teléfono, dirección, segmento (`PREMIUM`, `REGULAR`, `OCASIONAL`) y marca temporal de aceptación de privacidad (`privacy_accepted_at`). | Alta |
| **RF-SAL-002** | El sistema debe permitir la emisión de documentos fiscales (`INVOICE`, `CREDIT_NOTE`, `DEBIT_NOTE`) integrándose vía API con una **Imprenta Digital autorizada (Providencia SNAT/2024/000102)** o un **Agente Local de Máquina Fiscal** para obtener y almacenar de forma inmutable el número de control y validación fiscal. | Alta |
| **RF-SAL-003** | El sistema debe delegar la asignación del número de control fiscal a la Imprenta Digital autorizada o Máquina Fiscal homologada, registrando el número devuelto en `control_number` sin generación sintética local. | Alta |
| **RF-SAL-004** | El sistema debe recibir, almacenar y renderizar en la representación impresa/PDF el código QR oficial devuelto por la Imprenta Digital autorizada o el dispositivo fiscal homologado. | Alta |
| **RF-SAL-005** | El sistema debe prohibir el borrado o alteración de facturas fiscalizadas (`FISCALIZED`), gestionando devoluciones, descuentos posteriores o anulaciones fiscales exclusivamente mediante la emisión de **Notas de Crédito (`CREDIT_NOTE`) o Notas de Débito (`DEBIT_NOTE`)** referenciadas a la factura original (`parent_invoice_id`). | Alta |
| **RF-SAL-006** | El sistema debe descontar automáticamente el stock de los productos al emitir una factura (o reingresarlo al emitir una Nota de Crédito por devolución). | Alta |
| **RF-SAL-007** | El sistema debe permitir generar el Libro de Ventas mensual en formato CSV/Excel (estructura SENIAT). | Alta |
| **RF-SAL-008** | El sistema debe permitir la búsqueda de facturas por cliente, fecha, número de factura o número de control. | Media |
| **RF-SAL-009** | El sistema debe permitir la descarga de facturas en formato PDF y XML. | Alta |
| **RF-SAL-010** | El sistema debe permitir el registro de interacciones con clientes (llamadas, correos, reuniones) para el módulo CRM. | Media |
| **RF-SAL-011** | **Operación Bimoneda, Pagos Mixtos e IGTF:** El sistema debe soportar facturación bimoneda (`VES` y `USD`/`EUR` bajo tasa oficial BCV), desglosando obligatoriamente Monto Exento, Base Imponible, alícuotas de IVA (`iva_rate`: `16.00`, `8.00`, `15.00`), pagos mixtos multimoneda (`sales_invoice_payments`) y el cálculo automático de la percepción del **IGTF (3%)** sobre porciones pagadas en divisas. | Alta |
| **RF-SAL-012** | **Modo POS Offline-First:** El punto de venta debe operar de forma autónoma sin conexión a internet persistiendo borradores locales en **IndexedDB (`Dexie.js`)** con generación de `client_uuid`, ejecutando al reconectar, mediante `POST /pos/sync`, una sincronización idempotente sin duplicados y encolando los documentos para fiscalización ante la Imprenta Digital o Máquina Fiscal. | Alta |
| **RF-SAL-013** `[NUEVO]` | El sistema debe permitir reintentar la fiscalización de un documento en estado `PENDING_FISCALIZATION`. | Alta |
| **RF-SAL-014** `[NUEVO]` | El sistema debe recibir los resultados de la Imprenta Digital y del Agente Local de Máquina Fiscal mediante webhooks, validando la firma HMAC antes de procesarlos. | Alta |

---

## 7. Módulo B2B y Portal de Proveedores

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-B2B-001** | El sistema debe permitir a los proveedores acceder a un portal web separado con autenticación propia (o mediante vínculo directo de empresa `linked_company_id`). | Alta |
| **RF-B2B-002** | El proveedor debe poder visualizar las órdenes de compra asignadas a su empresa. | Alta |
| **RF-B2B-003** | El proveedor debe poder generar una cotización (`b2b_quote`) en respuesta a una orden de compra, ajustando precios y plazos de entrega. | Alta |
| **RF-B2B-004** | El comprador debe poder aceptar o rechazar la cotización del proveedor. | Alta |
| **RF-B2B-005** | El sistema debe permitir la comunicación (mensajería) entre comprador y proveedor asociada a una orden de compra (`b2b_messages`) con trazabilidad estricta de remitente (`buyer_user_id` o `supplier_user_id`) y `sender_type` (`BUYER`, `SUPPLIER`). | Alta |
| **RF-B2B-006** | El sistema debe notificar al proveedor por correo electrónico cuando se le asigne una nueva orden de compra. | Media |
| **RF-B2B-007** | El sistema debe notificar al comprador cuando el proveedor responda con una cotización o un mensaje. | Media |

---

## 8. Módulo de Contabilidad

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-ACC-001** | El sistema debe permitir la configuración del Plan de Cuentas (Catálogo de Cuentas) según el estándar venezolano. | Alta |
| **RF-ACC-002** | El sistema debe generar automáticamente asientos contables al emitir facturas de venta y notas de crédito/débito (débito/crédito a Clientes, Ingresos, IVA por Pagar e IGTF percibido). | Alta |
| **RF-ACC-003** | El sistema debe generar automáticamente asientos contables al registrar facturas de compra y sus comprobantes de retención. | Alta |
| **RF-ACC-004** | El sistema debe verificar que todo asiento esté balanceado (suma de débitos = suma de créditos). | Alta |
| **RF-ACC-005** | El sistema debe permitir la consulta de asientos contables por fecha, tipo de documento o cuenta. | Media |

---

## 9. Módulo de Fiscal (SENIAT)

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-FIS-001** | El sistema debe permitir la configuración de tasas impositivas (`IVA`, `ISLR`, `IGTF`, `MUNICIPAL`) por período. | Alta |
| **RF-FIS-002** | El sistema debe generar el Libro de Compras en el formato requerido por el SENIAT. | Alta |
| **RF-FIS-003** | El sistema debe generar el Libro de Ventas en el formato requerido por el SENIAT. | Alta |
| **RF-FIS-004** | El sistema debe generar la declaración de IVA e IGTF con base en los libros de compras y ventas. | Alta |
| **RF-FIS-005** | El sistema debe almacenar el historial de reportes fiscales generados en la tabla `fiscal_reports`. | Alta |
| **RF-FIS-006** | **Archivo TXT de Retenciones IVA (SENIAT):** El sistema debe generar el archivo plano en formato `.TXT` oficial exigido por el portal fiscal del SENIAT para las declaraciones quincenales de retenciones de IVA de Sujetos Pasivos Especiales conforme a la **Providencia Administrativa SNAT/2025/000054**. | Alta |
| **RF-FIS-007** `[NUEVO]` | El sistema debe permitir consultar las tasas de cambio oficiales BCV vigentes (`USD`, `EUR`). | Alta |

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
| **RF-REP-001** | El sistema debe mostrar un dashboard con métricas clave: ventas del día (en VES y referencia USD BCV), productos con stock crítico, facturas pendientes y estado de cola offline. | Alta |
| **RF-REP-002** | El sistema debe permitir generar reportes de ventas por período, producto y cliente. | Alta |
| **RF-REP-003** | El sistema debe permitir generar reportes de inventario (stock actual, productos agotados, productos con stock bajo y vencimientos). | Alta |
| **RF-REP-004** | El sistema debe permitir exportar todos los reportes a CSV, Excel y PDF. | Media |
| **RF-REP-005** | El sistema debe permitir visualizar gráficos interactivos (ventas por mes, productos más vendidos, distribución de medios de pago). | Media |

---

## 12. Módulo de Auditoría

| ID | Requisito | Prioridad |
| :--- | :--- | :--- |
| **RF-AUD-001** | El sistema debe registrar en `audit_trail` todas las operaciones de creación, modificación, fiscalización y eliminación lógica en las tablas críticas (productos, ventas, compras, usuarios, proveedores). | Alta |
| **RF-AUD-002** | El sistema debe almacenar en `audit_trail` el tipo de actor (`actor_type`), IP del usuario, el User-Agent y la acción realizada. | Alta |
| **RF-AUD-003** | El sistema debe almacenar en `audit_trail` los datos anteriores y posteriores a la modificación en formato `JSONB`. | Alta |
| **RF-AUD-004** | El sistema debe permitir la consulta del historial de auditoría por usuario, tabla o rango de fechas, impidiendo cualquier modificación o borrado sobre los registros almacenados. | Media |

---

## 13. Verificación de encoding

- **Método:** lectura del archivo como UTF-8 en Python, búsqueda del carácter de reemplazo U+FFFD y de las secuencias `Ă`, `đŸ`, `Ã`, `Â` (fuera de esta sección), y comprobación de la ausencia de BOM.
- **Resultado:** UTF-8 válido, sin BOM y sin secuencias corruptas. El archivo 2.1 del repositorio ya cumplía estas condiciones.
