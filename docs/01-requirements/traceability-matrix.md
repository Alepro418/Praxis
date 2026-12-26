# Matriz de trazabilidad - Praxis ERP/CRM v2.2

**Fecha:** 2026-12-26 · Contrato de referencia: [api-endpoints.md](../04-api-contracts/api-endpoints.md)

**Tests:** el repositorio no tiene pruebas de contrato ni de aceptación, por eso la columna de tests está en `—`. Las rutas omiten el prefijo `/api/v1`.

## Resumen

| Total RF | CUBIERTO | PARCIAL | NO_EXPUESTO | FALTANTE | CONTRADICE |
| --: | --: | --: | --: | --: | --: |
| 73 | 17 | 19 | 13 | 24 | 0 |

| Total endpoints | Con RF | Sin RF |
| --: | --: | --: |
| 40 | 40 | 0 |

## Autenticación

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-AUTH-001 | RNF-SEC-001, RNF-SEC-004, RNF-SEC-006 | `POST /auth/login` | CUBIERTO | — | — |
| RF-AUTH-002 | RNF-SEC-002 | `POST /auth/2fa/enable`<br>`POST /auth/2fa/verify`<br>`POST /auth/login` | PARCIAL | — | Flujo login con 2FA sin definir (OQ-002, OQ-003). |
| RF-AUTH-003 | RNF-SEC-006 | — | FALTANTE | — | OQ-007 |
| RF-AUTH-004 | RNF-SEC-006 | `POST /auth/login` | PARCIAL | — | Sin respuesta de bloqueo (OQ-008). |
| RF-AUTH-005 | RNF-SEC-007, RNF-LEG-002, RNF-SEC-009 | — | NO_EXPUESTO | — | Registro interno al iniciar sesión. |
| RF-AUTH-006 | RNF-SEC-008 | — | FALTANTE | — | OQ-009 |
| RF-AUTH-007 | RNF-SEC-001 | `POST /auth/login`<br>`POST /auth/refresh`<br>`POST /auth/logout`<br>`GET /auth/me`<br>`POST /supplier/login`<br>`POST /supplier/refresh` | PARCIAL | — | Sin logout de proveedor (OQ-004). |

## Empresas

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-COMP-001 | RNF-SEC-008 | — | FALTANTE | — | OQ-010 |
| RF-COMP-002 | RNF-SEC-008 | — | NO_EXPUESTO | — | Transversal: `X-Tenant-ID` y RLS (OQ-039). |
| RF-COMP-003 | RNF-SEC-008 | — | FALTANTE | — | OQ-012 |
| RF-COMP-004 | RNF-LEG-001 | `GET /company` | PARCIAL | — | Solo lectura (OQ-013). |
| RF-COMP-005 | RNF-PER-006 | `POST /company/onboarding/sector`<br>`GET /company/sector-schema`<br>`GET /company` | CUBIERTO | — | A-007 |

## Inventario

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-INV-001 | RNF-PER-001 | `GET /inventory/products`<br>`POST /inventory/products`<br>`GET /inventory/products/{id}`<br>`PUT /inventory/products/{id}` | PARCIAL | — | La petición no incluye precios (OQ-014). |
| RF-INV-002 | — | — | FALTANTE | — | OQ-015 |
| RF-INV-003 | — | — | FALTANTE | — | OQ-016 |
| RF-INV-004 | RNF-SEC-007 | `POST /inventory/stock-movements`<br>`GET /inventory/stock-movements` | PARCIAL | — | `TRANSFER` sin almacén destino (OQ-017). |
| RF-INV-005 | — | — | NO_EXPUESTO | — | Cálculo interno. |
| RF-INV-006 | — | — | NO_EXPUESTO | — | OQ-018 |
| RF-INV-007 | RNF-PER-001, RNF-PER-006 | `GET /inventory/products` | PARCIAL | — | Filtros sin especificar (OQ-019). |
| RF-INV-008 | — | — | FALTANTE | — | OQ-020 |

## Compras

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-PUR-001 | RNF-SEC-004 | — | FALTANTE | — | OQ-021 |
| RF-PUR-002 | — | `POST /purchasing/purchase-orders` | PARCIAL | — | Sin esquema de petición (OQ-022). |
| RF-PUR-003 | — | — | FALTANTE | — | Sin operación para pasar a `SENT` (OQ-023). |
| RF-PUR-004 | — | `POST /inventory/stock-movements` | PARCIAL | — | Sin recepción parcial (OQ-024). |
| RF-PUR-005 | RNF-LEG-001 | `POST /purchasing/purchase-invoices` | CUBIERTO | — | — |
| RF-PUR-006 | RNF-LEG-001, RNF-LEG-004 | `POST /purchasing/purchase-invoices` | PARCIAL | — | Sin consulta del comprobante (OQ-025). |
| RF-PUR-007 | RNF-PER-003 | `GET /fiscal/books/purchases` | CUBIERTO | — | Coincide con RF-FIS-002 (OQ-031). |
| RF-PUR-008 | RNF-PER-001 | `GET /purchasing/purchase-orders` | PARCIAL | — | Filtros sin especificar (OQ-019). |

## Ventas y clientes

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-SAL-001 | RNF-SEC-004, RNF-LEG-003 | — | FALTANTE | — | OQ-026 |
| RF-SAL-002 | RNF-PER-002, RNF-COM-003 | `POST /sales/invoices`<br>`POST /sales/invoices/{id}/credit-note`<br>`POST /sales/invoices/{id}/debit-note` | CUBIERTO | — | Normativa en revisión (OQ-001). |
| RF-SAL-003 | RNF-COM-003, RNF-REL-002 | `POST /sales/invoices`<br>`POST /webhooks/fiscal-provider`<br>`POST /webhooks/fiscal-machine` | CUBIERTO | — | — |
| RF-SAL-004 | RNF-COM-003 | `POST /sales/invoices`<br>`GET /sales/invoices/{id}`<br>`POST /webhooks/fiscal-provider` | CUBIERTO | — | — |
| RF-SAL-005 | RNF-LEG-004 | `POST /sales/invoices/{id}/credit-note`<br>`POST /sales/invoices/{id}/debit-note` | CUBIERTO | — | IGTF en notas sin definir (OQ-027). |
| RF-SAL-006 | — | `POST /sales/invoices`<br>`POST /sales/invoices/{id}/credit-note` | PARCIAL | — | La nota de crédito no lista productos (OQ-028). |
| RF-SAL-007 | RNF-PER-003 | `GET /fiscal/books/sales` | CUBIERTO | — | Coincide con RF-FIS-003 (OQ-031). |
| RF-SAL-008 | RNF-PER-001 | `GET /sales/invoices` | PARCIAL | — | Filtros sin especificar (OQ-019). |
| RF-SAL-009 | RNF-COM-003 | `POST /sales/invoices`<br>`GET /sales/invoices/{id}` | PARCIAL | — | Solo URL en la respuesta (OQ-029). |
| RF-SAL-010 | — | — | FALTANTE | — | OQ-030 |
| RF-SAL-011 | RNF-LEG-001, RNF-COM-004 | `POST /sales/invoices`<br>`POST /pos/sync` | PARCIAL | — | Un solo `iva_rate` por documento (OQ-011, OQ-032). |
| RF-SAL-012 | RNF-REL-005, RNF-PER-002 | `POST /pos/sync` | CUBIERTO | — | — |
| RF-SAL-013 | RNF-REL-002 | `POST /sales/invoices/{id}/retry-fiscalization` | CUBIERTO | — | `[NUEVO]` (OQ-033). |
| RF-SAL-014 | RNF-COM-003, RNF-SEC-010 | `POST /webhooks/fiscal-provider`<br>`POST /webhooks/fiscal-machine` | PARCIAL | — | `[NUEVO]`. Sin payload de la máquina fiscal (OQ-034). |

## B2B

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-B2B-001 | RNF-SEC-001 | `POST /supplier/login` | CUBIERTO | — | OQ-039 |
| RF-B2B-002 | RNF-PER-001 | `GET /supplier/orders` | CUBIERTO | — | — |
| RF-B2B-003 | — | `POST /supplier/orders/{id}/quote` | PARCIAL | — | Sin plazo de entrega (OQ-035). |
| RF-B2B-004 | — | `POST /purchasing/b2b/quotes/{id}/accept`<br>`POST /purchasing/b2b/quotes/{id}/reject` | PARCIAL | — | El comprador no puede consultar cotizaciones (OQ-036). |
| RF-B2B-005 | RNF-SEC-007 | `POST /purchasing/purchase-orders/{id}/messages`<br>`GET /supplier/messages`<br>`POST /supplier/messages` | PARCIAL | — | El comprador no puede leer mensajes (OQ-037). |
| RF-B2B-006 | RNF-REL-002 | — | NO_EXPUESTO | — | A-008, OQ-038 |
| RF-B2B-007 | RNF-REL-002 | — | NO_EXPUESTO | — | A-008, OQ-038 |

## Contabilidad

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-ACC-001 | — | — | FALTANTE | — | OQ-053 |
| RF-ACC-002 | — | — | NO_EXPUESTO | — | Generación interna (A-009). |
| RF-ACC-003 | — | — | NO_EXPUESTO | — | Generación interna (A-009). |
| RF-ACC-004 | — | — | NO_EXPUESTO | — | Validación interna (A-009). |
| RF-ACC-005 | RNF-PER-001 | — | FALTANTE | — | OQ-053 |

## Fiscal

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-FIS-001 | RNF-LEG-001 | — | FALTANTE | — | OQ-054 |
| RF-FIS-002 | RNF-PER-003 | `GET /fiscal/books/purchases` | CUBIERTO | — | OQ-031 |
| RF-FIS-003 | RNF-PER-003 | `GET /fiscal/books/sales` | CUBIERTO | — | OQ-031 |
| RF-FIS-004 | RNF-PER-003 | — | FALTANTE | — | OQ-054 |
| RF-FIS-005 | RNF-LEG-004, RNF-REL-003 | — | NO_EXPUESTO | — | Almacenamiento interno; consulta sin definir (OQ-055). |
| RF-FIS-006 | RNF-PER-003, RNF-LEG-001 | `GET /fiscal/retentions/txt` | CUBIERTO | — | — |
| RF-FIS-007 | RNF-COM-004, RNF-PER-006 | `GET /exchange-rates/latest` | CUBIERTO | — | `[NUEVO]` |

## RRHH

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-HR-001 | RNF-SEC-004, RNF-LEG-003 | — | FALTANTE | — | OQ-056 |
| RF-HR-002 | — | — | FALTANTE | — | OQ-056 |
| RF-HR-003 | — | — | FALTANTE | — | OQ-056 |

## Reportes

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-REP-001 | RNF-PER-001 | — | FALTANTE | — | OQ-057 |
| RF-REP-002 | RNF-PER-003 | — | FALTANTE | — | OQ-057 |
| RF-REP-003 | RNF-PER-003 | — | FALTANTE | — | OQ-057 |
| RF-REP-004 | — | — | FALTANTE | — | OQ-057 |
| RF-REP-005 | RNF-UX-001 | — | FALTANTE | — | OQ-057 |

## Auditoría

| RF | RNF aplicables | Endpoints | Estado | Test | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-AUD-001 | RNF-SEC-007, RNF-LEG-002 | — | NO_EXPUESTO | — | Registro interno. |
| RF-AUD-002 | RNF-SEC-007, RNF-LEG-002 | — | NO_EXPUESTO | — | Registro interno. |
| RF-AUD-003 | RNF-SEC-009, RNF-LEG-004 | — | NO_EXPUESTO | — | Registro interno. |
| RF-AUD-004 | RNF-SEC-009 | — | FALTANTE | — | OQ-058 |

## Endpoints (tabla inversa)

| Endpoint | RF |
| :--- | :--- |
| `POST /auth/login` | RF-AUTH-001, RF-AUTH-002, RF-AUTH-004, RF-AUTH-007 |
| `POST /auth/refresh` | RF-AUTH-007 |
| `POST /auth/logout` | RF-AUTH-007 |
| `GET /auth/me` | RF-AUTH-007 |
| `POST /auth/2fa/enable` | RF-AUTH-002 |
| `POST /auth/2fa/verify` | RF-AUTH-002 |
| `GET /company` | RF-COMP-004, RF-COMP-005 |
| `POST /company/onboarding/sector` | RF-COMP-005 |
| `GET /company/sector-schema` | RF-COMP-005 |
| `GET /exchange-rates/latest` | RF-FIS-007 |
| `GET /inventory/products` | RF-INV-001, RF-INV-007 |
| `POST /inventory/products` | RF-INV-001 |
| `GET /inventory/products/{id}` | RF-INV-001 |
| `PUT /inventory/products/{id}` | RF-INV-001 |
| `POST /inventory/stock-movements` | RF-INV-004, RF-PUR-004 |
| `GET /inventory/stock-movements` | RF-INV-004 |
| `GET /sales/invoices` | RF-SAL-008 |
| `POST /sales/invoices` | RF-SAL-002, RF-SAL-003, RF-SAL-004, RF-SAL-006, RF-SAL-009, RF-SAL-011 |
| `GET /sales/invoices/{id}` | RF-SAL-004, RF-SAL-009 |
| `POST /sales/invoices/{id}/credit-note` | RF-SAL-002, RF-SAL-005, RF-SAL-006 |
| `POST /sales/invoices/{id}/debit-note` | RF-SAL-002, RF-SAL-005 |
| `POST /sales/invoices/{id}/retry-fiscalization` | RF-SAL-013 |
| `POST /pos/sync` | RF-SAL-011, RF-SAL-012 |
| `GET /purchasing/purchase-orders` | RF-PUR-008 |
| `POST /purchasing/purchase-orders` | RF-PUR-002 |
| `POST /purchasing/purchase-invoices` | RF-PUR-005, RF-PUR-006 |
| `POST /purchasing/b2b/quotes/{id}/accept` | RF-B2B-004 |
| `POST /purchasing/b2b/quotes/{id}/reject` | RF-B2B-004 |
| `POST /purchasing/purchase-orders/{id}/messages` | RF-B2B-005 |
| `POST /supplier/login` | RF-AUTH-007, RF-B2B-001 |
| `POST /supplier/refresh` | RF-AUTH-007 |
| `GET /supplier/orders` | RF-B2B-002 |
| `POST /supplier/orders/{id}/quote` | RF-B2B-003 |
| `GET /supplier/messages` | RF-B2B-005 |
| `POST /supplier/messages` | RF-B2B-005 |
| `GET /fiscal/books/purchases` | RF-PUR-007, RF-FIS-002 |
| `GET /fiscal/books/sales` | RF-SAL-007, RF-FIS-003 |
| `GET /fiscal/retentions/txt` | RF-FIS-006 |
| `POST /webhooks/fiscal-provider` | RF-SAL-003, RF-SAL-004, RF-SAL-014 |
| `POST /webhooks/fiscal-machine` | RF-SAL-003, RF-SAL-014 |

## Endpoints sin RF

Ninguno.

## RNF sin RF que los invoque

Muchos son transversales (aplican a todo el sistema). RNF-PER-004 es el que además carece de respaldo funcional (OQ-040).

RNF-PER-004, RNF-PER-005, RNF-SEC-003, RNF-SEC-005, RNF-UX-002, RNF-UX-003, RNF-UX-004, RNF-UX-005, RNF-UX-006, RNF-REL-001, RNF-REL-004, RNF-MNT-001, RNF-MNT-002, RNF-MNT-003, RNF-MNT-004, RNF-MNT-005, RNF-COM-001, RNF-COM-002, RNF-DEP-001, RNF-DEP-002, RNF-DEP-003, RNF-DEP-004, RNF-DEP-005, RNF-SUP-001, RNF-SUP-002, RNF-SUP-003, RNF-REL-006, RNF-REL-007, RNF-SEC-011, RNF-COM-005, RNF-PER-007, RNF-REL-008, RNF-COM-006, RNF-REL-009
