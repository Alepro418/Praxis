# 📡 Contrato de API - Praxis ERP/CRM v2.1

**Versión:** 2.1
**Fecha:** 2026-12-09
**Base URL:** `https://praxis-erp.com`
**Prefijo API:** `/api/v1`
**Autenticación:** Laravel Sanctum (Access Tokens de 15 - 30 min + Refresh Tokens rotativos / cookies `HttpOnly + Secure + SameSite=Strict`; `Secure` obligatorio en producción)
**Formato:** `application/json`
**Especificación:** OpenAPI 3.1 (JSON Schema 2020-12)

## Changelog

**2026-12-26** (la versión del contrato se mantiene en 2.1)

- Corregidos JSON inválidos, rutas (`/pos/sync`, `/inventory/products/{id}`), URL base, rótulo de `2fa/enable`, autenticación de `/supplier/login` y errores tipográficos.
- `rates_to_ves` pasa a `rate_to_ves`, como en el diccionario de datos.
- Declarados OpenAPI 3.1, cookie `Secure`, alícuotas de IVA y enums `actor_type` y `sender_type`.
- Puntos sin resolver: ver [open-questions.md](../01-requirements/open-questions.md).

## 1. Convenciones y Cabeceras Estandar

Todas las peticiones autenticadas deben incluir las siguientes cabeceras HTTP:

| Cabecera | Requerido | Valor / Formato | Descripción | 
| :--- | :--- | :--- | :--- | 
| `Authorization` | Si | `Bearer <access_token>` | Token de acceso emitido por Laravel Sanctum | 
| `X-Tenant-ID` | si | `<company_uuid>` | UUID de la empresa activa (aislamiento multi-tenant y RLS) | 
| `Accept` | si | `application/json` | Fuerza respuesta estructurada en formato JSON | 
| `Content-Type` | Condicional | `application/json` | Requerido en peticiones `POST`, `PUT` y `PATCH` | 
| `Idempotency-key` | Condicional | `<client_uuid>` | UUID v4 generado en cliente para deduplicación idempotente en ventas POS offline y operaciones críticas | 
| `X-Request-ID` | Opcional | `<uuid>` | Identificador de correlación para trazabilidad en logs y `audit_trail` |

**Formato de fechas:** ISO 8601 (`YYYY-MM-DDTHH:mm:ssZ`).
**Formato monetario** `DECIMAL (15, 2)` serializado como string para evitar pérdida de precisión (ej. `"1250.00"`).
**Cantidades:** `DECIMAL (15, 4)` serializadas como string (ej. `"1.5000"`).
**Moneda:** Todo documento fiscal y de inventario incluye `currency_code (VES, USD, EUR)` y `exchange_rate (DECIMAL 15, 4)` cuando aplique. 

**Enumeraciones y alícuotas** (según el diccionario de datos):

- `actor_type`: `USER`, `SUPPLIER_USER`, `SYSTEM`.
- `sender_type`: `BUYER`, `SUPPLIER`.
- `iva_rate`: `"16.00"`, `"8.00"`, `"15.00"`.

## 2. Módulo de Autenticación (`/auth`)

| Método | Endpoint | Descripción | Autenticación | 
| :--- | :--- | :--- | :--- | 
| `POST` | `/auth/login` | Inicio de sesión (devuelve Access Token + Refresh Token rotativo) | No | 
| `POST` | `/auth/refresh` | Rotación de Refresh token y emisión de nuevo par de tokens | Refresh Token |
| `POST` | `/auth/logout` | Revocación de Access Token y Refresh Token activos | si |
| `GET` | `/auth/me` | Datos del usuario autenticado, empresa activa y permisos RBAC | si |
| `POST` | `/auth/2fa/enable` | Activar 2FA (genera secreto AES-256 y QR) | si |
| `POST` | `/auth/2fa/verify` | Verificar código TOTP y validar sesión | si |

`POST /auth/login`

**Request:**

```json
{
  "email": "contador@praxis-erp.com",
  "password": "Str0ngP@ssword2026!",
  "company_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
}
```

**Response `200 OK`:**

```json 
{
  "access_token": "1|Qw3rTy...",
  "refresh_token": "rt_8f2c1e9a...",
  "token_type": "Bearer",
  "expires_in": 1800,
  "requires_2fa": false,
  "user": {
    "id": "a1b2c3d4-0001-4000-8000-000000000001",
    "name": "María González",
    "email": "contador@praxis-erp.com",
    "actor_type": "USER"
  },
  "company": {
    "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "legal_name": "Distribuidora Andina, C.A.",
    "industry_sector": "GENERAL",
    "fiscal_provider": "DIGITAL_PRINTER"
  },
  "permissions": ["inventory.view", "sales.create", "fiscal.export"]
}
```

`POST /auth/refresh`

**Request:**

```json
{
  "refresh_token": "rt_8f2c1e9a..."
}
```

**Response `200 OK`:**

```json
{
  "access_token": "2|Zx9YwV...",
  "refresh_token": "rt_4b7d2c1f...",
  "token_type": "Bearer",
  "expires_in": 1800
}
```

> Si se detecta reutilización de un Refresh Token ya rotado, el servidor revoca toda la familia de tokens y responde 401 Unauthorized con code: "REFRESH_TOKEN_REUSED".

`POST /auth/logout`

**Response** `204 No Content` (revoca el par de tokens activo).

`GET /auth/me`

**Response `200 OK`:**

```json
{
  "user": {
    "id": "a1b2c3d4-0001-4000-8000-000000000001",
    "name": "María González",
    "email": "contador@praxis-erp.com",
    "two_factor_enabled": true
  },
  "companies": [
    { "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", "legal_name": "Distribuidora Andina, C.A.", "is_default": true },
    { "id": "c4f1a2b3-1111-4222-8333-444455556666", "legal_name": "Andina Servicios, C.A.", "is_default": false }
  ],
  "active_company_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "permissions": ["inventory.view", "sales.create", "fiscal.export"]
}
```

`POST /auth/2fa/enable`

**Response `200 OK`:**

```json 
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qr_svg_url": "https://praxis-erp.com/api/v1/auth/2fa/qr?token=eyJ...",
  "recovery_codes": ["A1B2-C3D4", "E5F6-G7H8", "I9J0-K1L2"]
}
```

`POST /auth/2fa/verify`

**Request:**

```json
{ "code": "482913" }
```

**Response `200 OK`:**

```json
{ "verified": true }
```

## 3. Módulo Empresa, Onboarding Multisectorial y Tasas BCV (`/company` y `/exchange-rates`)

| Método | Endpoint | Descripción | Autenticación | 
| :--- | :--- | :--- | :--- | 
| `GET` | `/company` | Datos de la empresa activa | Si | 
| `POST` | `/company/onboarding/sector` | Configurar rubro y `sector_schema` (JSONB) | Si (admin) |
| `GET` | `/company/sector-schema` | Devolver esquema dinámico para React | si |
| `GET` | `/exchange-rates/latest` | Tasas oficiales BCV vigentes (USD, EUR) | Si |

`POST /company/onboarding/sector`

**Request**

```json 
{
  "industry_sector": "PHARMACY",
  "fiscal_provider": "DIGITAL_PRINTER",
  "sector_schema": {
    "attributes": [
      { "key": "lote", "type": "string", "required": true, "indexed": true },
      { "key": "vencimiento", "type": "date", "required": true, "indexed": true },
      { "key": "principio_activo", "type": "string", "required": false }
    ]
  }
}
```

**Response `200 OK`:**

```json 
{
  "company_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "industry_sector": "PHARMACY",
  "fiscal_provider": "DIGITAL_PRINTER",
  "roles_created": ["Admin", "Gerente", "Almacenista", "Vendedor"],
  "sector_schema_version": 1
}
```

`GET /company/sector-schema`

**Response `200 OK`:**

```json 
{
  "industry_sector": "PHARMACY",
  "schema": {
    "attributes": [
      { "key": "lote", "type": "string", "required": true, "indexed": true },
      { "key": "vencimiento", "type": "date", "required": true, "indexed": true },
      { "key": "principio_activo", "type": "string", "required": false }
    ]
  }
}
```

`GET /exchange-rates/latest`

**Response `200 OK`:**

```json 
{
  "effective_date": "2026-12-09",
  "source": "BCV",
  "rates": [
    { "currency_code": "USD", "rate_to_ves": "36.5000" },
    { "currency_code": "EUR", "rate_to_ves": "39.8200" }
  ]
}
```

## 4. Módulo de Inventario (`/inventory`)

| Método | Endpoint | Descripción | Autenticación | 
| :--- | :--- | :--- | :--- | 
| `GET` | `/inventory/products` | listado de productos (filtros paginación) | Sí | 
| `POST` | `/inventory/products` | Crear producto | Sí |
| `GET` | `/inventory/products/{id}` | Detalle de producto | Sí |
| `PUT` | `/inventory/products/{id}` | Actualizar producto | Sí |
| `POST` | `/inventory/stock-movements` | Registrar movimiento de stock | Sí |
| `GET` | `/inventory/stock-movements` | Consultar movimientos | Sí |

`POST /inventory/products`

**Request**

```json
{
  "code": "MED-00042",
  "name": "Amoxicilina 500mg",
  "description": "Antibiótico de amplio espectro",
  "category_id": "b1b2c3d4-0001-4000-8000-000000000001",
  "brand_id": "b1b2c3d4-0002-4000-8000-000000000002",
  "unit_type": "Unidad",
  "is_service": false,
  "tax_percentage": "16.00",
  "is_tax_exempt": false,
  "custom_attributes": {
    "principio_activo": "Amoxicilina",
    "registro_sanitario": "F-12345",
    "lote": "L-2026-042",
    "vencimiento": "2027-06-30"
  },
  "min_stock": "10.0000",
  "max_stock": "500.0000"
}
```

**Response `201 Created`:**

```json
{
  "id": "c2d3e4f5-0003-4000-8000-000000000003",
  "company_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "code": "MED-00042",
  "name": "Amoxicilina 500mg",
  "unit_type": "Unidad",
  "tax_percentage": "16.00",
  "is_tax_exempt": false,
  "custom_attributes": {
    "principio_activo": "Amoxicilina",
    "registro_sanitario": "F-12345",
    "lote": "L-2026-042",
    "vencimiento": "2027-06-30"
  },
  "min_stock": "10.0000",
  "max_stock": "500.0000",
  "is_active": true,
  "created_at": "2026-12-09T14:22:31Z"
}
```

`POST /inventory/stock-movements`

**Request**

```json
{
  "product_id": "c2d3e4f5-0003-4000-8000-000000000003",
  "warehouse_id": "d3e4f5a6-0004-4000-8000-000000000004",
  "document_type": "PURCHASE",
  "document_id": "e4f5a6b7-0005-4000-8000-000000000005",
  "movement_type": "IN",
  "quantity": "120.0000",
  "currency_code": "USD",
  "exchange_rate": "36.5000",
  "unit_cost_ves": "182.5000",
  "unit_cost_ref": "5.0000",
  "lot_number": "L-2026-042",
  "expiry_date": "2027-06-30"
}
```

**Response `201 Created`:**

```json
{
  "id": "f5a6b7c8-0006-4000-8000-000000000006",
  "product_id": "c2d3e4f5-0003-4000-8000-000000000003",
  "movement_type": "IN",
  "quantity": "120.0000",
  "currency_code": "USD",
  "exchange_rate": "36.5000",
  "unit_cost_ves": "182.5000",
  "unit_cost_ref": "5.0000",
  "created_at": "2026-12-09T15:00:00Z"
}
```

## 5. Módulo de Ventas, POS Offline y SENIAT (`/sales` y `/pos`)

| Método | Endpoint | Descripción | Autenticación | 
| :--- | :--- | :--- | :--- | 
| `GET` | `/sales/invoices` | Listado de facturas | Sí | 
| `POST` | `/sales/invoices` | Emitir factura (flujo fiscal bimoneda + pagos mixtos) | Sí |
| `GET` | `/sales/invoices/{id}` | Detalle de factura | Sí |
| `POST` | `/sales/invoices/{id}/credit-note` | Emitir Nota de Crédito | Sí |
| `POST` | `/sales/invoices/{id}/debit-note` | Emitir Nota de Débito | Sí |
| `POST` | `/sales/invoices/{id}/retry-fiscalization` | Reintentar fiscalización pendiente | Sí |
| `POST` | `/pos/sync` | Sincronización por lote de ventas offline (deduplicación por `client_uuid`) | Sí |

`POST /sales/invoices`

**Headers: `Idempotency-Key: <client_uuid>`**

**Request:**

```json
{
  "client_uuid": "7d8e9f00-1111-4222-8333-444455556666",
  "customer_id": "b7c8d9e0-0007-4000-8000-000000000007",
  "branch_id": "c8d9e0f1-0008-4000-8000-000000000008",
  "invoice_type": "CREDITO_FISCAL",
  "issue_date": "2026-12-09",
  "currency_code": "USD",
  "exchange_rate": "36.5000",
  "items": [
    {
      "product_id": "c2d3e4f5-0003-4000-8000-000000000003",
      "description": "Amoxicilina 500mg",
      "quantity": "2.0000",
      "unit_price": "5.0000",
      "discount": "0.00"
    }
  ],
  "fiscal_breakdown": {
    "exempt_amount": "0.00",
    "taxable_base": "10.00",
    "iva_rate": "16.00",
    "iva_amount": "1.60"
  },
  "payments": [
    {
      "payment_method": "EFECTIVO",
      "currency_code": "USD",
      "amount": "6.00",
      "exchange_rate": "36.5000",
      "applies_igtf": true,
      "reference": "CASH-USD-001"
    },
    {
      "payment_method": "PAGO_MOVIL",
      "currency_code": "VES",
      "amount": "219.00",
      "exchange_rate": "1.0000",
      "applies_igtf": false,
      "reference": "PM-998877"
    }
  ]
}
```

**Response `201 Created` (fiscalizada en línea):**

```json
{
  "id": "d9e0f1a2-0009-4000-8000-000000000009",
  "client_uuid": "7d8e9f00-1111-4222-8333-444455556666",
  "document_type": "INVOICE",
  "parent_invoice_id": null,
  "invoice_number": "00000123",
  "control_number": "00-00045678",
  "status": "FISCALIZED",
  "issue_date": "2026-12-09",
  "currency_code": "USD",
  "exchange_rate": "36.5000",
  "exempt_amount": "0.00",
  "taxable_base": "10.00",
  "iva_rate": "16.00",
  "iva_amount": "1.60",
  "igtf_base_amount": "6.00",
  "igtf_amount": "0.18",
  "total_amount": "11.78",
  "qr_code": "https://seniat.gob.ve/verify?control=00-00045678&rif=J-12345678-9",
  "signature_hash": "sha256:9f2c1e9a...",
  "xml_file": "https://praxis-erp.com/storage/fiscal/xml/2026/00000123.xml",
  "pdf_file": "https://praxis-erp.com/storage/fiscal/pdf/2026/00000123.pdf",
  "payments": [
    {
      "id": "e0f1a2b3-0010-4000-8000-000000000010",
      "payment_method": "EFECTIVO",
      "currency_code": "USD",
      "amount": "6.00",
      "exchange_rate": "36.5000",
      "amount_ves": "219.00",
      "applies_igtf": true,
      "reference": "CASH-USD-001"
    },
    {
      "id": "f1a2b3c4-0011-4000-8000-000000000011",
      "payment_method": "PAGO_MOVIL",
      "currency_code": "VES",
      "amount": "219.00",
      "exchange_rate": "1.0000",
      "amount_ves": "219.00",
      "applies_igtf": false,
      "reference": "PM-998877"
    }
  ],
  "fiscal_provider_reference": "DP-2026-0000000123",
  "fiscalized_at": "2026-12-09T15:10:42Z",
  "created_at": "2026-12-09T15:10:40Z"
}
```

**Response `202 Accepted` (contingencia fiscal — proveedor no disponible):**

```json 
{
  "id": "d9e0f1a2-0009-4000-8000-000000000009",
  "client_uuid": "7d8e9f00-1111-4222-8333-444455556666",
  "status": "PENDING_FISCALIZATION",
  "invoice_number": "00000123",
  "control_number": null,
  "qr_code": null,
  "message": "Factura registrada. Pendiente de fiscalización; se reintentará automáticamente.",
  "retry_after_seconds": 60
}
```

`POST /sales/invoices/{id}/credit-note`

**Request**

```json 
{
  "reason": "Devolución total por producto defectuoso",
  "issue_date": "2026-12-10",
  "amounts": {
    "exempt_amount": "0.00",
    "taxable_base": "10.00",
    "iva_rate": "16.00",
    "iva_amount": "1.60"
  }
}
```

**Response `201 Created`:**

```json
{
  "id": "a2b3c4d5-0012-4000-8000-000000000012",
  "document_type": "CREDIT_NOTE",
  "parent_invoice_id": "d9e0f1a2-0009-4000-8000-000000000009",
  "status": "FISCALIZED",
  "control_number": "00-00045680",
  "total_amount": "11.60",
  "created_at": "2026-12-10T09:00:00Z"
}
```

`POST /sales/invoices/{id}/debit-note`

**Request:**

```json
{
  "reason": "Ajuste de precio por flete adicional",
  "issue_date": "2026-12-10",
  "amounts": {
    "exempt_amount": "0.00",
    "taxable_base": "5.00",
    "iva_rate": "16.00",
    "iva_amount": "0.80"
  }
}
```

**Response `201 Created`:**

```json
{
  "id": "b3c4d5e6-0013-4000-8000-000000000013",
  "document_type": "DEBIT_NOTE",
  "parent_invoice_id": "d9e0f1a2-0009-4000-8000-000000000009",
  "status": "FISCALIZED",
  "control_number": "00-00045681",
  "total_amount": "5.80",
  "created_at": "2026-12-10T09:30:00Z"
}
```

`POST /sales/invoices/{id}/retry-fiscalization`

**Response `202 Accepted`:**

```json
{
  "id": "d9e0f1a2-0009-4000-8000-000000000009",
  "status": "PENDING_FISCALIZATION",
  "attempt": 2,
  "next_retry_at": "2026-12-09T15:14:42Z"
}
```

`POST /pos/sync`

**Request (lote de ventas offline):**

```json
{
  "sales": [
    {
      "client_uuid": "8e9f0a1b-2222-4333-8444-555566667777",
      "customer_id": "b7c8d9e0-0007-4000-8000-000000000007",
      "branch_id": "c8d9e0f1-0008-4000-8000-000000000008",
      "issue_date": "2026-12-09",
      "currency_code": "VES",
      "exchange_rate": "1.0000",
      "items": [
        {
          "product_id": "c2d3e4f5-0003-4000-8000-000000000003",
          "quantity": "1.0000",
          "unit_price": "182.50",
          "discount": "0.00"
        }
      ],
      "fiscal_breakdown": {
        "exempt_amount": "0.00",
        "taxable_base": "182.50",
        "iva_rate": "16.00",
        "iva_amount": "29.20"
      },
      "payments": [
        {
          "payment_method": "EFECTIVO",
          "currency_code": "VES",
          "amount": "211.70",
          "exchange_rate": "1.0000",
          "applies_igtf": false
        }
      ]
    }
  ]
}
```

**Response `207 Multi-Status`:**

```json
{
  "results": [
    {
      "client_uuid": "8e9f0a1b-2222-4333-8444-555566667777",
      "status": "CREATED",
      "invoice_id": "c4d5e6f7-0014-4000-8000-000000000014",
      "invoice_status": "PENDING_FISCALIZATION"
    }
  ],
  "summary": {
    "total": 1,
    "created": 1,
    "duplicated": 0,
    "failed": 0
  }
}
```

> Si un `client_uuid` ya existe para el tenant, el servidor responde status: `"DUPLICATED"` con el `invoice_id` original; nunca genera un duplicado.

## 6. Módulo de Compras y Portal B2B (/purchasing y /supplier)

| Método | Endpoint | Descripción | Autenticación | 
| :--- | :--- | :--- | :--- | 
| `GET` | `/purchasing/purchase-orders` | Listado de órdenes de compra | Sí | 
| `POST` | `/purchasing/purchase-orders` | Crear orden de compra | Sí |
| `POST` | `/purchasing/purchase-invoices` | Registrar factura de compra con retenciones | Sí |
| `POST` | `/purchasing/b2b/quotes/{id}/accept` | Aceptar cotización del proveedor | Sí |
| `POST` | `/purchasing/b2b/quotes/{id}/reject` | Rechazar cotización del proveedor | Sí |
| `POST` | `/purchasing/purchase-orders/{id}/messages` | Enviar mensaje al proveedor | Sí |

`POST /purchasing/purchase-invoices`

**Request:**

```json
{
  "supplier_id": "d5e6f7a8-0015-4000-8000-000000000015",
  "purchase_order_id": "e6f7a8b9-0016-4000-8000-000000000016",
  "invoice_number": "FAC-2026-00456",
  "control_number": "00-00088123",
  "issue_date": "2026-12-05",
  "currency_code": "VES",
  "exchange_rate": "1.0000",
  "exempt_amount": "0.00",
  "base_amount": "5000.00",
  "iva_amount": "800.00",
  "total": "5800.00"
}
```

**Response 201 Created:**

```json
{
  "id": "f7a8b9c0-0017-4000-8000-000000000017",
  "invoice_number": "FAC-2026-00456",
  "control_number": "00-00088123",
  "exempt_amount": "0.00",
  "base_amount": "5000.00",
  "iva_amount": "800.00",
  "total": "5800.00",
  "withholding_islr": "100.00",
  "withholding_iva": "600.00",
  "retention_voucher_number": "20261200000001",
  "net_payable": "5100.00",
  "currency_code": "VES",
  "exchange_rate": "1.0000",
  "payment_status": "PENDING",
  "created_at": "2026-12-09T16:00:00Z"
}
```

`POST /purchasing/b2b/quotes/{id}/accept`

**Request**

```json
{ "notes": "Cotización aprobada, favor despachar antes del 15/12." }
```

**Response 200 OK:**

```json
{
  "quote_id": "a8b9c0d1-0018-4000-8000-000000000018",
  "status": "ACCEPTED",
  "purchase_order_id": "e6f7a8b9-0016-4000-8000-000000000016",
  "supplier_status": "CONFIRMED"
}
```

`POST /purchasing/b2b/quotes/{id}/reject`

**Request:**

```json
{ "reason": "Precios por encima del presupuesto asignado." }
```

**Response `200 OK`:**

```json
{
  "quote_id": "a8b9c0d1-0018-4000-8000-000000000018",
  "status": "REJECTED"
}
```

`POST /purchasing/purchase-orders/{id}/messages`

**Request:**

```json
{ "message": "¿Podrían confirmar disponibilidad del lote L-2026-042?" }
```

**Response `201 Created`:**

```json
{
  "id": "b9c0d1e2-0019-4000-8000-000000000019",
  "purchase_order_id": "e6f7a8b9-0016-4000-8000-000000000016",
  "sender_type": "BUYER",
  "buyer_user_id": "a1b2c3d4-0001-4000-8000-000000000001",
  "supplier_user_id": null,
  "message": "¿Podrían confirmar disponibilidad del lote L-2026-042?",
  "is_read": false,
  "created_at": "2026-12-09T16:20:00Z"
}
```

## 7. Rutas del Portal de Proveedores (B2B)

| Método | Endpoint | Descripción | Autenticación | 
| :--- | :--- | :--- | :--- | 
| `POST` | `/supplier/login` | Login del proveedor (guard independiente) | No | 
| `POST` | `/supplier/refresh` | Rotación de Refresh Token del proveedor | Sí |
| `GET` | `/supplier/orders` | Órdenes asignadas al proveedor | Sí |
| `POST` | `/supplier/orders/{id}/quote` | Crear/actualizar cotización | Sí |
| `GET` | `/supplier/messages` | Mensajes del proveedor | Sí |
| `POST` | `/supplier/messages` | Enviar mensaje al comprador | Sí |

`POST /supplier/login`

**Request:**

```json
{
  "email": "ventas@proveedor-andino.com",
  "password": "Sup3rS3cret!"
}
```

**Response `200 OK`:**

```json
{
  "access_token": "sp_1|Aq2Ws3...",
  "refresh_token": "srt_7d8e9f...",
  "token_type": "Bearer",
  "expires_in": 1800,
  "supplier": {
    "id": "d5e6f7a8-0015-4000-8000-000000000015",
    "business_name": "Proveedor Andino, C.A.",
    "rif": "J-98765432-1"
  },
  "portal_user": {
    "id": "c0d1e2f3-0020-4000-8000-000000000020",
    "name": "Luis Pérez",
    "role": "SALES"
  }
}
```

`POST /supplier/refresh`

**Request:**

```json
{ "refresh_token": "srt_7d8e9f..." }
```

**Response `200 OK`:**

```json
{
  "access_token": "sp_2|Bx3Yt4...",
  "refresh_token": "srt_1a2b3c...",
  "token_type": "Bearer",
  "expires_in": 1800
}
```

`POST /supplier/orders/{id}/quote`

**Request:**

```json
{
  "quote_number": "COT-2026-0771",
  "valid_until": "2026-12-20",
  "items": [
    { "product_id": "c2d3e4f5-0003-4000-8000-000000000003", "quantity": "120.0000", "unit_price": "5.0000" }
  ]
}
```

**Response `201 Created`:**

```json
{
  "id": "d1e2f3a4-0021-4000-8000-000000000021",
  "purchase_order_id": "e6f7a8b9-0016-4000-8000-000000000016",
  "quote_number": "COT-2026-0771",
  "status": "SENT",
  "valid_until": "2026-12-20",
  "created_by_supplier": "c0d1e2f3-0020-4000-8000-000000000020",
  "created_at": "2026-12-09T16:40:00Z"
}
```

`POST /supplier/messages`

**Request:**

```json
{
  "purchase_order_id": "e6f7a8b9-0016-4000-8000-000000000016",
  "message": "Lote L-2026-042 disponible. Enviamos cotización adjunta."
}
```

**Response `201 Created`:**

```json
{
  "id": "e2f3a4b5-0022-4000-8000-000000000022",
  "purchase_order_id": "e6f7a8b9-0016-4000-8000-000000000016",
  "sender_type": "SUPPLIER",
  "buyer_user_id": null,
  "supplier_user_id": "c0d1e2f3-0020-4000-8000-000000000020",
  "message": "Lote L-2026-042 disponible. Enviamos cotización adjunta.",
  "is_read": false,
  "created_at": "2026-12-09T16:45:00Z"
}
```

## 8. Módulo Fiscal (`/fiscal`) y Webhooks (`/webhooks`)

| Método | Endpoint | Descripción | Autenticación | 
| :--- | :--- | :--- | :--- | 
| `GET` | `/fiscal/books/purchases` | Libro de Compras (CSV/Excel) | Sí | 
| `GET` | `/fiscal/books/sales` | Libro de Ventas (CSV/Excel) | Sí |
| `GET` | `/fiscal/retentions/txt` | Archivos TXT quincenales SENIAT (SNAT/2025/000054) | Sí |
| `POST` | `/webhooks/fiscal-provider` | Callback de la Imprenta Digital autorizada | Firma HMAC |
| `POST` | `/webhooks/fiscal-machine` | Callback del Agente Local de máquina fiscal | Firma HMAC |

`GET /fiscal/retentions/txt`

**Query params:** `period_year=2026&period_month=12&period_quincena=1&tax_type=IVA`

**Response:** `200 OK` (`application/octet-stream`)

```txt
20261200000001J-12345678-9J-98765432-100000001234500000000160000000192.00
20261200000002J-12345678-9J-11223344-500000000678900000000160000000108.62
```

> El formato sigue la especificación oficial del SENIAT para declaraciones quincenales de retenciones de Contribuyentes Especiales.

`POST /webhooks/fiscal-provider`

**Headers:** `X-Signature: sha256=<hmac>`

**Request:**

```json
{
  "provider_reference": "DP-2026-0000000123",
  "invoice_id": "d9e0f1a2-0009-4000-8000-000000000009",
  "status": "FISCALIZED",
  "control_number": "00-00045678",
  "signature_hash": "sha256:9f2c1e9a...",
  "qr_code": "https://seniat.gob.ve/verify?control=00-00045678&rif=J-12345678-9",
  "xml_file": "https://praxis-erp.com/storage/fiscal/xml/2026/00000123.xml",
  "issued_at": "2026-12-09T15:10:42Z"
}
```

**Response `200 OK`:**

```json
{ "received": true }
```

>El webhook debe validar la firma HMAC antes de procesar el payload. Si la verificación falla, se responde `401 Unauthorized`.

## 9. Códigos de Error Estándar

Todas las respuestas de error siguen el siguiente formato:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Los datos enviados no son válidos.",
    "details": [
      { "field": "items.0.quantity", "message": "La cantidad debe ser mayor que cero." }
    ],
    "request_id": "a1b2c3d4-e5f6-4000-8000-000000000099"
  }
}
```

| Código HTTP | `code` | Cuándo se produce | 
| :--- | :--- | :--- | 
| `400 Bad Request` | `BAD_REQUEST` | Payload malformado o parámetros inválidos. | 
| `401 Unauthorized` | `UNAUTHENTICATED` | Token ausente, expirado o inválido. |
| `401 Unauthorized` | `REFRESH_TOKEN_REUSED` | Reutilización de Refresh Token rotado (se revoca la familia). |
| `403 Forbidden` | `FORBIDDEN` | El usuario no posee el permiso RBAC requerido. |
| `403 Forbidden` | `TENANT_MISMATCH` | El `X-Tenant-ID` no coincide con la empresa del token. |
| `404 Not Found` | `NOT_FOUND` | Recurso inexistente en el tenant activo. |
| `409 Conflict` | `IDEMPOTENCY_DUPLICATE` | `client_uuid` ya existe para el tenant (venta offline duplicada). La respuesta incluye el recurso existente. |
| `409 Conflict` | `FISCALIZED_INVOICE_IMMUTABLE` | Intento de modificar o eliminar una factura ya fiscalizada (`control_number` inmutable). Debe usarse Nota de Crédito/Débito. |
| `409 Conflict` | `INSUFFICIENT_STOCK` | Stock insuficiente al emitir una venta. |
| `422 Unprocessable Entity` | `VALIDATION_ERROR` | Errores de validación en `FormRequest`(incluye `details`). |
| `422 Unprocessable Entity` | `FISCAL_PROVIDER_ERROR` | El proveedor fiscal rechazó la factura (validación fiscal). |
| `429 Too Many Requests` | `RATE_LIMITED` | Límite de peticiones excedido (60/min en auth, 1000/min en general). Incluye cabecera `Retry-After`. |
| `500 Internal Server Error` | `INTERNAL_ERROR` | Error no controlado. Incluye `request_id` para correlación. |
| `503 Service Unavailable` | `FISCAL_PROVIDER_UNAVAILABLE` | Imprenta digital o agente local no disponible; la factura queda en `PENDING_FISCALIZATION`. |

**Ejemplo `409 IDEMPOTENCY_DUPLICATE`:**

```json
{
  "error": {
    "code": "IDEMPOTENCY_DUPLICATE",
    "message": "Ya existe una factura con este client_uuid.",
    "details": {
      "client_uuid": "7d8e9f00-1111-4222-8333-444455556666",
      "invoice_id": "d9e0f1a2-0009-4000-8000-000000000009",
      "status": "FISCALIZED"
    },
    "request_id": "b2c3d4e5-f6a7-4000-8000-000000000100"
  }
}
```

**Ejemplo `429 RATE_LIMITED`:**

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Demasiadas peticiones. Intente de nuevo en 42 segundos.",
    "details": { "retry_after": 42 },
    "request_id": "c3d4e5f6-a7b8-4000-8000-000000000101"
  }
}
```