# Preguntas abiertas - Praxis ERP/CRM v2.2

**Fecha:** 2026-12-26 · 58 preguntas. Empieza por OQ-001.

## Normativa (prioridad)

- **OQ-001** — SNAT/2026/00093 deroga SNAT/2011/00071 y 2024/000102. ¿Se rediseña la emisión fiscal para la nueva norma antes de su vigencia (recomendado) o se mantiene el diseño y se adapta después? Revisar RF-SAL-002 a 005, RF-COMP-005, RNF-LEG-001, RNF-COM-003 y los textos legales.

## Autenticación

- **OQ-002** — Login con 2FA: ¿el login entrega tokens completos, un token temporal restringido o ninguno hasta verificar? La URL `/auth/2fa/qr` del ejemplo no está en la tabla de endpoints: ¿se documenta o se devuelve el QR incrustado?
- **OQ-003** — RNF-SEC-002 exige 2FA también a usuarios fiscales; RF-AUTH-002 solo a administrativos y financieros. ¿Cuál vale?
- **OQ-004** — No existe logout de proveedor. ¿Se añade `/supplier/logout` o se usa otro mecanismo?
- **OQ-005** — El contrato devuelve `refresh_token` en JSON y también menciona cookie `HttpOnly`. ¿Para la SPA va en cookie, en el cuerpo o depende del cliente?
- **OQ-006** — RNF-SEC-006 menciona endpoints públicos de sync, pero `/pos/sync` requiere autenticación. ¿Qué límite le aplica?
- **OQ-007** — Recuperación de contraseña: ¿añadir `/auth/forgot-password` y `/auth/reset-password` (recomendado) o sacarla del MVP? ¿Aplica a proveedores?
- **OQ-008** — Bloqueo tras 5 intentos: ¿duración, desbloqueo, código HTTP y `code` de error?
- **OQ-009** — RBAC: ¿qué operaciones expone la API para roles y permisos?

## Empresas

- **OQ-010** — ¿Las empresas se crean por API (registro público), por un administrador de plataforma o por proceso interno?
- **OQ-012** — Sucursales: ¿CRUD completo en la API?
- **OQ-013** — Parámetros fiscales: ¿`PUT /company` u otro endpoint?
- **OQ-039** — `X-Tenant-ID` es obligatorio en toda petición autenticada. ¿Aplica a las rutas `/supplier/*`, y qué valor usa el proveedor?

## Inventario

- **OQ-014** — ¿Qué campos de precio lleva el producto en la API?
- **OQ-015** — Categorías jerárquicas: ¿CRUD en la API?
- **OQ-016** — Almacenes: ¿CRUD en la API?
- **OQ-017** — `TRANSFER`: ¿almacén destino en el mismo movimiento o dos movimientos?
- **OQ-018** — Alertas de stock: ¿job con correo, notificación en la app o endpoint?
- **OQ-019** — ¿Qué parámetros de filtro y paginación tienen los listados?
- **OQ-020** — Exportar inventario: ¿endpoint o generación en el cliente?

## Compras

- **OQ-021** — Proveedores: ¿CRUD en la API?
- **OQ-022** — ¿Cuál es el esquema de creación de una orden de compra?
- **OQ-023** — ¿Cómo se envía una orden (`SENT`): endpoint propio o al crearla?
- **OQ-024** — Recepción parcial: ¿endpoint de recepción sobre la orden o solo movimientos de stock?
- **OQ-025** — Comprobante de retención: ¿consulta y descarga propias?

## Ventas

- **OQ-011** — El 15% es alícuota adicional suntuaria según el plan de seguridad. ¿Se suma a la general o se registra sola? ¿`iva_rate` va por línea?
- **OQ-026** — Clientes: ¿CRUD en la API?
- **OQ-027** — Notas de crédito/débito: ¿cómo se calcula el IGTF? El ejemplo de factura tiene IGTF y la nota de crédito total no lo refleja.
- **OQ-028** — ¿La nota de crédito debe indicar productos y cantidades devueltas?
- **OQ-029** — PDF/XML: ¿bastan las URL (¿con qué autorización?) o se requiere endpoint de descarga?
- **OQ-030** — Interacciones CRM: ¿CRUD en la API?
- **OQ-032** — En el ejemplo de factura los pagos equivalen a 12.00 USD y el total es 11.78. ¿Hay vuelto, saldo a favor o es un error del ejemplo?
- **OQ-033** — Con el proveedor caído el ejemplo responde 202, pero la tabla de errores define 503 para el mismo caso. ¿Cuál vale?
- **OQ-034** — ¿Qué payload envía el Agente Local de máquina fiscal? ¿Y el formato de rechazo del proveedor?

## B2B

- **OQ-035** — Cotización: ¿qué campo expresa el plazo de entrega?
- **OQ-036** — ¿Cómo consulta el comprador las cotizaciones recibidas?
- **OQ-037** — ¿Cómo lee el comprador los mensajes del proveedor?
- **OQ-038** — Notificaciones: ¿solo correo por job (recomendado) o también consulta por API?

## Contabilidad, fiscal, RRHH, reportes y auditoría

- **OQ-031** — RF-PUR-007/RF-FIS-002 y RF-SAL-007/RF-FIS-003 parecen duplicados. ¿Se fusionan?
- **OQ-053** — Contabilidad: ¿qué endpoints exponen el plan de cuentas y los asientos? ¿Entra en el MVP?
- **OQ-054** — ¿Qué endpoints configuran tasas impositivas y generan la declaración de IVA/IGTF?
- **OQ-055** — `fiscal_reports`: ¿se consulta el historial por API?
- **OQ-056** — RRHH: ¿qué endpoints, o se difiere (prioridad Media)?
- **OQ-057** — Reportes y dashboard: ¿qué endpoints de datos y exportación?
- **OQ-058** — Auditoría: ¿endpoint de consulta por usuario, tabla y fechas? ¿Quién puede usarlo?

## No funcionales

- **OQ-040** — RNF-PER-004 (50 usuarios simultáneos): ¿añadir un RF o retirar la métrica?
- **OQ-041** — ¿Qué RTO y RPO se exigen?
- **OQ-042** — Backups: ¿cada cuánto se verifica la integridad, qué RPO y qué pasa si un backup falla?
- **OQ-043** — Cobertura del 70%: ¿incluye pruebas de contrato? ¿Qué se excluye (p. ej. adaptadores fiscales)?
- **OQ-044** — Monitoreo: ¿qué métricas, SLO y alertas?
- **OQ-045** — Logs: ¿JSON estructurado? ¿El servidor genera `X-Request-ID` si falta?
- **OQ-046** — ¿Cada cuánto y cómo se rotan los secretos?
- **OQ-047** — ¿Qué herramienta escanea dependencias y qué severidad bloquea?
- **OQ-048** — ¿Cuál es la política de versiones y deprecación de la API?
- **OQ-049** — ¿Qué escenarios y criterios tienen las pruebas de carga?
- **OQ-050** — ¿Cómo se gestionan incidentes y runbooks?
- **OQ-051** — ¿`issue_date`, quincenas y libros se calculan en `America/Caracas`?
- **OQ-052** — ¿Algún log técnico necesita conservarse 10 años?
