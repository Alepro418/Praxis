# 🗺️ Hoja de Ruta del Proyecto (Roadmap) - Praxis ERP/CRM

**Versión:** 2.1
**Fecha:** 2026-12-11
**Inicio proyectado:** Enero 2027 (lunes 4 de enero de 2027)
**Duración estimada:** 9 sprints × 2 semanas = 18 semanas (~4.5 meses)
**Estructura:** 2 fases (MVP Comercial + Expansión ERP)

---

## 🎯 Visión General del Roadmap

El roadmap de Praxis ERP/CRM se divide en dos fases claras que permiten **salir al mercado con un producto vendible en 3 meses** y, posteriormente, ampliar el alcance hacia un ERP completo sin bloquear la comercialización.

| Fase | Sprints | Duración | Objetivo estratégico |
| :--- | :--- | :--- | :--- |
| **Fase 1 — MVP Comercial** | 1 a 6 | 3 meses (12 semanas) | Producto listo para venta: multi-tenant, inventario multisectorial, compras con retenciones, ventas bimoneda con fiscalización SENIAT, POS offline y portal B2B con reportes fiscales básicos. |
| **Fase 2 — Expansión ERP** | 7 a 9 | 1.5 meses (6 semanas) | Post-lanzamiento: contabilidad automatizada, RRHH/Nómina, hardening de seguridad, pruebas E2E y despliegue en producción. |

```txt
FASE 1 — MVP COMERCIAL (Vendible)                  FASE 2 — EXPANSIÓN ERP (Post-lanzamiento)
├─ S1: Núcleo, Multi-Tenant, Sanctum, Onboarding   ├─ S7: Contabilidad Automatizada
├─ S2: Inventario Multisectorial + Dynamic Forms   ├─ S8: RRHH / Nómina
├─ S3: Stock Bimoneda + Compras + Retenciones      └─ S9: QA E2E, Hardening, Producción
├─ S4: Ventas Bimoneda + IGTF + Adaptadores SENIAT
├─ S5: POS Offline-First + Contingencia Fiscal
└─ S6: Portal B2B + Reportes SENIAT (MVP) 🚀
```

### 📅 Calendario proyectado

| Sprint | Semanas | Fechas aproximadas | Fase |
| :--- | :--- | :--- | :--- |
| S1 | 1-2 | 04 ene – 15 ene 2027 | 1 |
| S2 | 3-4 | 18 ene – 29 ene 2027 | 1 |
| S3 | 5-6 | 01 feb – 12 feb 2027 | 1 |
| S4 | 7-8 | 15 feb – 26 feb 2027 | 1 |
| S5 | 9-10 | 01 mar – 12 mar 2027 | 1 |
| S6 | 11-12 | 15 mar – 26 mar 2027 | 1 — **🚀 Hito: MVP vendible** |
| S7 | 13-14 | 29 mar – 09 abr 2027 | 2 |
| S8 | 15-16 | 12 abr – 23 abr 2027 | 2 |
| S9 | 17-18 | 26 abr – 07 may 2027 | 2 — **🏁 Hito: Producción** |

> ⚠️ Las fechas son proyectadas. Considerar feriados venezolanos (Carnaval en febrero y Semana Santa a finales de marzo de 2027) al planificar la capacidad de S3 y S6; verificar el calendario oficial.

---

## 🧱 Stack y Principios Transversales

- **Backend:** Laravel 11 (PHP 8.3), PostgreSQL, Redis.
- **Frontend:** React 18 (SPA/PWA), TypeScript.
- **Infraestructura:** Docker / Docker Compose desde el Sprint 1.
- **Multi-tenancy:** Una base de datos compartida con aislamiento por `company_id` mediante el trait/scope global `BelongsToTenant`.
- **Dinero:** Todos los montos y tasas con `DECIMAL(15,4)`; nunca `float`.
- **Bimoneda:** Todo documento financiero guarda monto en VES y USD junto con la tasa BCV aplicada (inmutable una vez emitido).
- **Idempotencia y trazabilidad:** Operaciones críticas (sync offline, facturación) idempotentes y auditables.

### ✅ Definition of Done (aplica a cada Sprint)

- Código revisado (PR con al menos 1 aprobación) y mergeado a `main`.
- Pruebas unitarias y de integración del sprint en verde (PHPUnit / Jest).
- Pruebas de aislamiento multi-tenant en todo endpoint nuevo (un tenant nunca ve datos de otro).
- Migraciones reversibles y *seeders* de demo por sector.
- Documentación de API (OpenAPI) actualizada.
- Demo funcional al cierre del sprint.

---

# 🟢 FASE 1 — MVP COMERCIAL (Sprints 1 a 6 · 3 meses)

> **Meta:** al cierre del Sprint 6, un comercio venezolano de farmacia, panadería o repuestos puede operar, facturar cumpliendo normativa SENIAT, vender sin conexión y comunicarse con sus proveedores.

---

## Sprint 1: Núcleo, Multi-Tenant, Sanctum y Onboarding Multisectorial (Semana 1-2)

**Objetivo:** Base técnica sólida, aislamiento de datos por empresa, autenticación segura y configuración inicial por sector.

**Backend**
- Entorno **Docker** (app, PostgreSQL, Redis, Nginx) con CI básico.
- Proyecto **Laravel 11** + **React 18** (monorepo o repos separados definidos).
- Tablas: `companies`, `branches`, `users`, `exchange_rates`.
- Aislamiento multi-tenant con trait y *global scope* **`BelongsToTenant`** (inyección automática de `company_id`).
- Autenticación con **Laravel Sanctum** usando esquema **Access Token (corta duración) + Refresh Token (rotativo)**.
- **2FA** (TOTP) para usuarios; códigos de recuperación.
- Roles y permisos básicos por sucursal.
- Tabla **`exchange_rates`** (tasa BCV): registro diario USD→VES, fuente, fecha-valor y usuario; servicio para obtener la tasa vigente.
- **`SectorConfiguratorService`** con sectores iniciales: `PHARMACY`, `BAKERY`, `AUTO_PARTS`. Al registrar una empresa aplica automáticamente: categorías base, atributos personalizados sugeridos, reglas de exención de IVA por defecto y unidades de medida.

**Frontend**
- Layout base, ruteo protegido y manejo de sesión (renovación automática con refresh token).
- Flujo de **registro/onboarding**: datos de empresa (RIF), selección de sector, primera sucursal y usuario administrador.
- Pantallas de login, 2FA y gestión de tasa BCV.

**Criterios de aceptación**
- Un usuario de la empresa A no puede leer ni escribir datos de la empresa B (pruebas automáticas).
- Refresh token rotativo invalida el token anterior al usarse.
- Onboarding crea una empresa funcional por sector en menos de 5 minutos.

---

## Sprint 2: Inventario Multisectorial y Formularios Dinámicos (Semana 3-4)

**Objetivo:** Catálogo de productos adaptable a cada sector sin cambios de código.

**Backend**
- Tablas: `products`, `categories`, `brands`, `warehouses`.
- `products` con cantidades y precios en **`DECIMAL(15,4)`** (venta por peso, litros, fracciones).
- Campo **`is_tax_exempt`** (exención de IVA por producto, ej. alimentos básicos y medicamentos según corresponda).
- Campo **`custom_attributes` (`JSONB`)** con **índice GIN** para búsqueda eficiente por atributos del sector (ej. principio activo y lote/vencimiento en farmacia; compatibilidad marca/modelo/año en repuestos).
- API CRUD de productos, búsqueda y paginación (incluye filtrado por `custom_attributes`).
- Esquema de atributos por sector servido por el `SectorConfiguratorService`.

**Frontend**
- Componentes reutilizables **`dynamic-forms`** en React que renderizan campos según el esquema de atributos del sector (texto, número, fecha, selección, booleano) con validación.
- Listado de productos (tabla responsive, filtros dinámicos por sector).
- Formulario de creación/edición de productos basado en `dynamic-forms`.
- Gestión de categorías, marcas y almacenes.

**Criterios de aceptación**
- Un producto de farmacia y uno de repuestos se crean con el mismo formulario mostrando campos distintos.
- Búsqueda por atributo personalizado responde en < 300 ms con 50.000 productos.

---

## Sprint 3: Movimientos de Stock y Compras (Semana 5-6)

**Objetivo:** Trazabilidad bimoneda del inventario y gestión de compras con retenciones automáticas.

**Backend**
- Tabla **`stock_movements`** bimoneda: costo unitario y total en **VES y USD**, tasa BCV aplicada, tipo (entrada, salida, ajuste, transferencia) y referencia al documento origen.
- Tablas: **`suppliers`** (con **`linked_company_id`** nullable para el **Puente B2B** hacia otra empresa de Praxis), `purchase_orders`, `purchase_invoices` (y sus ítems).
- Al recibir una orden de compra se genera automáticamente el movimiento de entrada y se actualiza el costo.
- API de ajustes manuales de stock con motivo obligatorio.
- **Cálculo automático de retenciones de IVA e ISLR** sobre facturas de compra según el tipo de contribuyente del proveedor.
- Generación de **comprobante de retención con numeración `AAAAMM00000001`** (año, mes y correlativo de 8 dígitos, secuencia por empresa y sin saltos).

**Frontend**
- Historial de movimientos por producto y por almacén.
- Directorio de proveedores (con opción de vincular a empresa Praxis existente).
- Formularios de orden de compra y factura de compra con selección de productos.
- Vista de retenciones calculadas y comprobantes.

**Criterios de aceptación**
- Recibir una OC genera la entrada de stock en VES y USD con la tasa del día.
- El correlativo del comprobante es único y secuencial incluso con concurrencia (bloqueo/secuencia en BD).
- Retenciones calculadas coinciden con casos de prueba validados por contador.

---

## Sprint 4: Ventas Bimoneda, IGTF y Adaptadores SENIAT (Semana 7-8)

**Objetivo:** Facturación cumpliendo normativa fiscal con pagos en múltiples monedas.

**Backend**
- Tablas: **`customers`** (con **Blind Indexing** para búsqueda por RIF/cédula/correo sin almacenar el dato sensible en claro), `sales_invoices`, `sales_invoice_items`, **`sales_invoice_payments`**.
- **Pagos mixtos** (efectivo VES, efectivo USD, transferencia, punto de venta, etc.) con conversión por tasa BCV.
- **IGTF 3%** calculado automáticamente sobre la porción pagada en divisas.
- **Notas de Crédito y Notas de Débito** vinculadas a la factura original mediante **`parent_invoice_id`**.
- Descuento automático de stock al facturar (genera `stock_movements`).
- Interfaz **`FiscalProviderInterface`** con dos implementaciones:
  - **`DigitalPrinterAdapter`**: imprenta digital conforme a la **Providencia SNAT/2024/000102** (número de control y QR).
  - **`FiscalMachineAgentAdapter`**: comunicación con máquina fiscal mediante agente local.
- Documentos fiscales inmutables una vez emitidos (anulación solo mediante Nota de Crédito).

**Frontend**
- Registro y búsqueda de clientes.
- Formulario de facturación con búsqueda rápida de productos, desglose de IVA/IGTF y pagos mixtos.
- Emisión de Notas de Crédito/Débito desde la factura origen.
- Configuración del proveedor fiscal por sucursal.

**Criterios de aceptación**
- Factura con pago mixto muestra totales correctos en VES y USD, y base del IGTF exacta.
- Cambiar de adaptador fiscal no requiere modificar la lógica de ventas.
- La búsqueda de clientes por RIF funciona vía Blind Index sin exponer el dato en claro en la BD.

---

## Sprint 5: POS Offline-First y Contingencia Fiscal (Semana 9-10)

**Objetivo:** Operar el punto de venta sin conexión a internet, algo crítico en Venezuela.

**Backend**
- Endpoint de sincronización por lotes **idempotente** mediante **`client_uuid`** (reintentos no duplican facturas ni movimientos).
- Resolución de conflictos de stock y reglas de reconciliación al sincronizar.
- Registro de eventos de contingencia fiscal.

**Frontend**
- **PWA** instalable (Service Worker, manifest, caché de catálogo y tasa BCV).
- **IndexedDB con Dexie.js**: catálogo, clientes, tasa vigente y documentos pendientes.
- Cola de sincronización **`syncQueue`** con reintentos exponenciales, estado por documento y alertas de fallos.
- Interfaz POS optimizada (teclado, lector de códigos de barras, atajos).
- **Panel de contingencia fiscal**: estado de conexión, documentos pendientes de fiscalización, numeración de contingencia y regularización posterior.

**Criterios de aceptación**
- Una jornada completa de ventas sin internet se sincroniza sin pérdida ni duplicados.
- Si la sincronización se interrumpe y se reintenta, el resultado es idéntico (idempotencia verificada).
- El cajero ve en todo momento cuántos documentos están pendientes.

---

## Sprint 6: Portal B2B de Proveedores y Reportes SENIAT MVP (Semana 11-12)

**Objetivo:** Conectar comercios con proveedores y cerrar el cumplimiento fiscal básico para lanzar.

**Backend**
- Tablas: **`supplier_portal_users`**, **`supplier_catalog`**, **`b2b_quotes`**, **`b2b_messages`** (con **integridad estricta**: claves foráneas, estados controlados y mensajes inmutables).
- Autenticación de proveedores con **JWT/Sanctum independiente** del de los usuarios internos.
- El proveedor ve sus OC asignadas, mantiene su catálogo y genera cotizaciones.
- Mensajería comprador–proveedor (tiempo real o *polling*).
- Aprovechamiento del Puente B2B (`linked_company_id`): OC de una empresa Praxis llega directamente al portal de la empresa proveedora.
- **Reportes fiscales:**
  - **Libro de Compras**
  - **Libro de Ventas**
  - **Archivo TXT de Retenciones de IVA** conforme a la **Providencia SNAT/2025/000054**

**Frontend**
- Portal del proveedor: login, dashboard, catálogo, cotizaciones y mensajería.
- Bandeja de cotizaciones para el comprador (comparar, aceptar, convertir a OC).
- Pantalla de reportes fiscales con filtros por período y exportación (PDF/Excel/TXT).

**Criterios de aceptación**
- Flujo completo: OC → cotización → aceptación → recepción → retención → reporte.
- El TXT de retenciones pasa la validación de estructura definida en la providencia.
- Un proveedor nunca accede a datos de otros proveedores ni a datos internos del comprador.

### 🚀 Hito de cierre de Fase 1: **MVP Vendible**
Checklist de salida: demo por sector (`PHARMACY`, `BAKERY`, `AUTO_PARTS`), validación de reportes con un contador externo, manual de inicio rápido y primeros clientes piloto activos.

---

# 🔵 FASE 2 — EXPANSIÓN ERP (Sprints 7 a 9 · 1.5 meses)

> **Meta:** convertir el MVP en un ERP completo y llevarlo a producción endurecida, mientras ya se comercializa la Fase 1.

---

## Sprint 7: Contabilidad Automatizada (Semana 13-14)

**Objetivo:** Asientos contables automáticos y reportes contables.

- Tablas: **`chart_of_accounts`**, **`accounting_entries`**, **`accounting_entry_lines`**.
- Plan de cuentas base por sector, personalizable por empresa.
- Eventos de dominio que generan **asientos automáticos** al facturar (ventas, IVA, IGTF, costo de ventas), al comprar (compras, retenciones) y por ajustes de inventario.
- Asientos bimoneda con tasa BCV y diferencial cambiario.
- Frontend: configuración de impuestos y cuentas por evento, libro diario, mayor y balance de comprobación, exportación de reportes.

**Criterios de aceptación:** los asientos cuadran (debe = haber) en todo documento; el balance de comprobación coincide con el total de operaciones del período.

---

## Sprint 8: Recursos Humanos y Nómina (Semana 15-16)

**Objetivo:** Gestión de empleados y nómina mensual.

- Tablas: **`employees`**, **`payrolls`**, **`payroll_items`**.
- API CRUD de empleados; cálculo y registro de nómina (asignaciones, deducciones de ley, bonos, prestaciones básicas).
- Generación del **asiento contable de nómina** integrado con el Sprint 7.
- Frontend: directorio de empleados, generación de nómina y recibos de pago.

**Criterios de aceptación:** la nómina calculada coincide con casos validados; cada corrida genera su asiento contable.

> 📌 *Pendiente de validar con asesoría laboral:* parámetros vigentes de ley (salario, bonos, aportes parafiscales) antes de comenzar el sprint.

---

## Sprint 9: QA, Hardening de Seguridad y Producción (Semana 17-18)

**Objetivo:** Estabilizar, asegurar y desplegar.

- Pruebas unitarias e integración (PHPUnit, Jest) y **pruebas E2E con Cypress** de los flujos críticos (onboarding, venta bimoneda, POS offline, OC→retención, portal B2B).
- **Hardening de seguridad:**
  - Tabla **`audit_trail` append-only** (sin UPDATE/DELETE, con permisos de BD restringidos y encadenamiento por hash).
  - Revisión OWASP Top 10, rate limiting, cabeceras seguras, rotación de secretos y política de respaldos cifrados.
  - Pruebas de penetración básicas y revisión de aislamiento multi-tenant.
- Optimización de consultas (índices, caché **Redis**) y pruebas de carga.
- Documentación técnica final (Swagger/OpenAPI) y manual de usuario con capturas.
- **Despliegue en producción** (VPS o AWS) con CI/CD, monitoreo, alertas y plan de recuperación ante desastres.
- Capacitación al equipo de soporte.

**Criterios de aceptación:** suite E2E en verde en el pipeline, 0 vulnerabilidades críticas abiertas, backup restaurado con éxito en simulacro.

### 🏁 Hito de cierre de Fase 2: **Producción con ERP completo**

---

## ⚠️ Riesgos Principales y Mitigación

| Riesgo | Impacto | Mitigación |
| :--- | :--- | :--- |
| Cambios en normativa SENIAT durante el desarrollo | Alto | Adaptadores desacoplados (`FiscalProviderInterface`); validar providencias con asesor tributario antes de S4 y S6. |
| Complejidad del POS offline (conflictos de sincronización) | Alto | Idempotencia por `client_uuid`, pruebas de sync con cortes simulados y piloto controlado. |
| Fuga de datos entre tenants | Crítico | Scope global obligatorio, pruebas automáticas de aislamiento por endpoint y revisión en S9. |
| Disponibilidad y volatilidad de la tasa BCV | Medio | Tasa manual de respaldo, historial inmutable por documento. |
| Infraestructura inestable (energía/conectividad) | Medio | Enfoque offline-first y despliegue con respaldos automáticos. |
| Alcance excesivo en Fase 1 | Alto | Congelar alcance al inicio de S1; todo lo no esencial se mueve a Fase 2 o backlog. |

---

## 📝 Historial de Cambios

| Versión | Fecha | Cambios |
| :--- | :--- | :--- |
| 2.1 | 2026-12-11 | División en 2 fases (MVP Comercial / Expansión ERP). Sanctum con refresh tokens y 2FA, `SectorConfiguratorService`, inventario multisectorial con JSONB/GIN, stock bimoneda, retenciones IVA/ISLR, IGTF, adaptadores fiscales, POS offline con Dexie.js, portal B2B y reportes SENIAT en MVP, `audit_trail` append-only. Contabilidad, RRHH y producción pasan a Fase 2. |
| 2.0 | — | Versión previa (9 sprints, sin separación de fases). |
