# 🗃️ Diccionario de Datos - Praxis ERP/CRM v2.1

**Versión:** 2.1  
**Fecha:** 2026-12-09  
**Base de Datos:** PostgreSQL 16+  
**Autor:** Equipo Praxis

---

## 🔹 Convenciones Generales

- **Primary Key:** `UUID` (generado con `gen_random_uuid()` en PostgreSQL).
- **Auditoría:** Todas las tablas incluyen los siguientes campos (se omiten en las tablas individuales por claridad, salvo excepciones explícitas):
  - `created_by` (UUID → `users.id`, NOT NULL)
  - `updated_by` (UUID → `users.id`, NOT NULL)
  - `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT `CURRENT_TIMESTAMP`)
  - `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT `CURRENT_TIMESTAMP`)
  - *Excepción (`audit_trail`):* La tabla `audit_trail` es estrictamente inmutable (*append-only*) para garantizar trazabilidad fiscal y forense; por lo tanto, **NO** incluye los campos `updated_by`, `updated_at` ni `deleted_at`.
- **Soft Delete:** `deleted_at` (TIMESTAMPTZ, NULL) – para conservar histórico y cumplir con auditoría (no aplica en `audit_trail`).
- **Moneda y Operación Bimoneda:** `DECIMAL(15,2)` para importes monetarios estándar y `DECIMAL(15,4)` para tasas de cambio y costos unitarios de precisión. El sistema soporta operación **bimoneda (`VES` y `USD`/`EUR` bajo referencia oficial BCV)**, registrando el código de moneda (`VARCHAR(3)`), la tasa de cambio vigente (`exchange_rate`) y el equivalente expresado en bolívares (`VES`) conforme a la normativa fiscal venezolana.
- **Identificación Fiscal:** `VARCHAR(15)` para RIF, con formato `J-12345678-9` (validación en aplicación).
- **Índices recomendados:** Crear índices en todas las claves foráneas, índices GIN en columnas `JSONB` de atributos dinámicos (`custom_attributes`), índices únicos compuestos para aislamiento multi-tenant (`(company_id, email)`), y búsquedas frecuentes (`rif`, `ci_rif_hash`, `email_hash`, `code`, `invoice_number`, `client_uuid`).

---

## 📂 Módulo 0: Núcleo (Empresa, Usuarios, Seguridad y Auditoría)

### Tabla: `companies`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `legal_name` | VARCHAR(200) | NO | – | Razón Social |
| `trade_name` | VARCHAR(200) | SÍ | – | Nombre Comercial |
| `rif` | VARCHAR(15) | NO | – | RIF (único por empresa) |
| `tax_regime` | VARCHAR(50) | NO | – | Régimen fiscal (Ej: General, Especial, Exportador) |
| `industry_sector` | VARCHAR(50) | NO | `'GENERAL'` | Sector comercial (Ej: `PHARMACY`, `BAKERY`, `AUTO_PARTS`, `GENERAL`) |
| `sector_schema` | JSONB | NO | `'{}'` | Configuración de metadatos y reglas dinámicas según el sector |
| `fiscal_provider` | VARCHAR(30) | NO | `'DIGITAL_PRINTER'` | Modalidad de emisión fiscal (Ej: `DIGITAL_PRINTER`, `FISCAL_MACHINE`) |
| `address` | TEXT | NO | – | Dirección fiscal completa |
| `phone` | VARCHAR(20) | SÍ | – | Teléfono principal |
| `email` | VARCHAR(150) | SÍ | – | Correo corporativo |
| `website` | VARCHAR(150) | SÍ | – | Sitio web |
| `seniat_control_number` | VARCHAR(50) | SÍ | – | Número de autorización de facturación (SENIAT) |
| `logo_url` | TEXT | SÍ | – | Ruta del logo para facturas y reportes |
| `is_active` | BOOLEAN | NO | `true` | Empresa activa/desactivada |

---

### Tabla: `branches`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `name` | VARCHAR(100) | NO | – | Nombre de la sucursal (Ej: Principal, Sucursal Este) |
| `address` | TEXT | NO | – | Dirección de la sucursal |
| `phone` | VARCHAR(20) | SÍ | – | Teléfono de contacto |

---

### Tabla: `users`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` (multitenencia) |
| `branch_id` | UUID | SÍ | `NULL` | FK → `branches(id)` (NULL si es superadmin) |
| `name` | VARCHAR(100) | NO | – | Nombre completo del usuario |
| `email` | VARCHAR(150) | NO | – | Correo electrónico (restricción `UNIQUE(company_id, email)` para permitir acceso multi-empresa a contadores/gerentes) |
| `email_hash` | VARCHAR(64) | NO | – | Hash determinístico SHA-256/HMAC del correo para *Blind Indexing* y búsquedas cifradas |
| `password` | TEXT | NO | – | Hash de contraseña (bcrypt/Argon2id) |
| `two_factor_secret` | TEXT | SÍ | `NULL` | Secreto para 2FA (Google Authenticator) |
| `two_factor_recovery_codes` | TEXT | SÍ | `NULL` | Códigos de respaldo encriptados |
| `is_active` | BOOLEAN | NO | `true` | Usuario activo/desactivado |
| `last_login_at` | TIMESTAMPTZ | SÍ | `NULL` | Último acceso exitoso |

---

### Tabla: `roles` y `permissions`
Se utilizará el paquete `spatie/laravel-permission` con sus tablas nativas (`roles`, `permissions`, `role_has_permissions`, `model_has_roles`, `model_has_permissions`).  
Se extenderán con un campo `company_id` para aislar permisos por empresa (multitenencia).

---

### Tabla: `audit_trail`
*(Nota: Tabla estrictamente append-only; excluye `updated_by`, `updated_at` y `deleted_at`.)*

| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `actor_type` | VARCHAR(20) | NO | `'USER'` | Tipo de actor que ejecuta la acción (`USER`, `SUPPLIER_USER`, `SYSTEM`) |
| `user_id` | UUID | SÍ | `NULL` | FK → `users(id)` o `supplier_portal_users(id)` según `actor_type` (NULL si es `SYSTEM`) |
| `ip_address` | INET | SÍ | – | Dirección IP desde donde se realizó la acción |
| `user_agent` | TEXT | SÍ | – | Navegador/SO del usuario |
| `action` | VARCHAR(50) | NO | – | Ej: `CREATE`, `UPDATE`, `DELETE`, `LOGIN`, `EXPORT`, `FISCALIZE` |
| `table_name` | VARCHAR(100) | SÍ | – | Tabla afectada |
| `record_id` | UUID | SÍ | – | ID del registro afectado |
| `old_data` | JSONB | SÍ | – | Datos previos a la modificación (en JSON) |
| `new_data` | JSONB | SÍ | – | Datos nuevos (en JSON) |
| `created_at` | TIMESTAMPTZ | NO | `CURRENT_TIMESTAMP` | Momento exacto e inmutable de la acción (índice obligatorio) |

---

### Tabla: `exchange_rates`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `currency_code` | VARCHAR(3) | NO | – | Código ISO de la divisa (`USD`, `EUR`) |
| `rate_to_ves` | DECIMAL(15,4) | NO | – | Tasa de conversión oficial hacia Bolívares (`VES`) |
| `effective_date` | DATE | NO | – | Fecha de vigencia fiscal de la tasa |
| `source` | VARCHAR(30) | NO | `'BCV'` | Fuente oficial de la tasa (Ej: `BCV`) |
| `created_at` | TIMESTAMPTZ | NO | `CURRENT_TIMESTAMP` | Fecha y hora de registro de la tasa |

---

## 📦 Módulo 1: Inventario y Logística Multisectorial

### Tabla: `categories`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `name` | VARCHAR(100) | NO | – | Nombre de la categoría (Ej: Electrónicos, Alimentos, Medicamentos) |
| `parent_id` | UUID | SÍ | `NULL` | FK → `categories(id)` (para subcategorías) |

---

### Tabla: `brands`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `name` | VARCHAR(100) | NO | – | Nombre de la marca (Ej: Samsung, Nestlé) |

---

### Tabla: `products`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `category_id` | UUID | SÍ | `NULL` | FK → `categories(id)` |
| `brand_id` | UUID | SÍ | `NULL` | FK → `brands(id)` |
| `code` | VARCHAR(50) | NO | – | Código interno o SKU (único por empresa) |
| `name` | VARCHAR(200) | NO | – | Nombre del producto |
| `description` | TEXT | SÍ | – | Descripción detallada |
| `unit_type` | VARCHAR(20) | NO | – | Unidad: `Unidad`, `Kg`, `Litro`, `Metro`, `Caja` |
| `is_service` | BOOLEAN | NO | `false` | `true` si es servicio (no maneja stock) |
| `is_tax_exempt` | BOOLEAN | NO | `false` | `true` si el producto/servicio está exento de IVA según normativa SENIAT |
| `weight` | DECIMAL(10,2) | SÍ | – | Peso en Kg (para logística) |
| `volume` | DECIMAL(10,2) | SÍ | – | Volumen en m³ |
| `tax_percentage` | DECIMAL(5,2) | NO | `16.00` | Alícuota de IVA aplicable (`16.00`, `8.00`, `15.00`, o `0.00` si es exento) |
| `min_stock` | DECIMAL(15,4) | NO | `0.0000` | Stock mínimo para alarmas (soporta fracciones por peso/volumen) |
| `max_stock` | DECIMAL(15,4) | SÍ | `NULL` | Stock máximo opcional (soporta fracciones por peso/volumen) |
| `custom_attributes` | JSONB | NO | `'{}'` | Atributos específicos del sector (Ej: principio activo, número de parte OEM, ingredientes). **Requiere índice GIN.** |
| `is_active` | BOOLEAN | NO | `true` | Producto activo/desactivado |

---

### Tabla: `warehouses`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `branch_id` | UUID | SÍ | `NULL` | FK → `branches(id)` |
| `name` | VARCHAR(100) | NO | – | Nombre del almacén (Ej: Almacén Central) |
| `address` | TEXT | SÍ | – | Dirección del almacén |

---

### Tabla: `stock_movements`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `product_id` | UUID | NO | – | FK → `products(id)` |
| `warehouse_id` | UUID | NO | – | FK → `warehouses(id)` |
| `document_type` | VARCHAR(20) | NO | – | `PURCHASE`, `SALE`, `ADJUSTMENT`, `TRANSFER` |
| `document_id` | UUID | NO | – | ID del documento origen (factura, orden, etc.) |
| `movement_type` | VARCHAR(10) | NO | – | `IN` o `OUT` |
| `quantity` | DECIMAL(15,4) | NO | – | Cantidad movida (soporta decimales para peso/volumen) |
| `currency_code` | VARCHAR(3) | NO | `'VES'` | Moneda de origen del costo (`VES`, `USD`, `EUR`) |
| `exchange_rate` | DECIMAL(15,4) | NO | `1.0000` | Tasa de cambio BCV aplicada al movimiento |
| `unit_cost_ves` | DECIMAL(15,4) | NO | – | Costo unitario expresado en Bolívares (`VES`) |
| `unit_cost_ref` | DECIMAL(15,4) | NO | – | Costo unitario en moneda de referencia (`USD`/`EUR`) |
| `lot_number` | VARCHAR(50) | SÍ | – | Número de lote (si aplica) |
| `expiry_date` | DATE | SÍ | – | Fecha de vencimiento (si aplica) |
| `created_by` | UUID | NO | – | FK → `users(id)` (quién registró el movimiento) |

---

## 📦 Módulo 2: Compras y Proveedores (con Puente B2B)

### Tabla: `suppliers`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `linked_company_id` | UUID | SÍ | `NULL` | FK → `companies(id)` (vincula automáticamente comercios/distribuidores ya registrados en Praxis) |
| `rif` | VARCHAR(15) | NO | – | RIF (único por empresa) |
| `business_name` | VARCHAR(200) | NO | – | Razón Social |
| `contact_name` | VARCHAR(100) | SÍ | – | Persona de contacto |
| `phone` | VARCHAR(20) | SÍ | – | Teléfono |
| `email` | VARCHAR(150) | SÍ | – | Correo |
| `address` | TEXT | SÍ | – | Dirección |
| `payment_terms_days` | INTEGER | NO | `30` | Días de crédito |
| `withholding_islr_rate` | DECIMAL(5,2) | SÍ | – | % retención ISLR (si aplica) |
| `withholding_iva_rate` | DECIMAL(5,2) | SÍ | – | % retención IVA (si aplica) |
| `is_active` | BOOLEAN | NO | `true` | Proveedor activo/desactivado |
| `portal_enabled` | BOOLEAN | NO | `false` | Habilita el acceso al portal B2B |
| `portal_username` | VARCHAR(100) | SÍ | `NULL` | Usuario para el login del proveedor (único) |

---

### Tabla: `purchase_orders`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `supplier_id` | UUID | NO | – | FK → `suppliers(id)` |
| `branch_id` | UUID | NO | – | FK → `branches(id)` (sucursal destino) |
| `warehouse_id` | UUID | NO | – | FK → `warehouses(id)` (almacén destino) |
| `order_date` | DATE | NO | – | Fecha de emisión |
| `expected_delivery_date` | DATE | SÍ | – | Fecha esperada de recepción |
| `status` | VARCHAR(20) | NO | `DRAFT` | `DRAFT`, `SENT`, `RECEIVED`, `CANCELLED` |
| `subtotal` | DECIMAL(15,2) | NO | – | Suma de productos sin impuestos |
| `discount` | DECIMAL(15,2) | SÍ | `0` | Descuento global |
| `tax` | DECIMAL(15,2) | NO | – | IVA calculado |
| `total` | DECIMAL(15,2) | NO | – | Total a pagar |
| `supplier_quote_id` | UUID | SÍ | `NULL` | FK → `b2b_quotes(id)` (cotización aceptada) |
| `supplier_status` | VARCHAR(30) | NO | `PENDING` | `PENDING`, `QUOTED`, `CONFIRMED`, `DESPATCHED`, `RECEIVED` |
| `supplier_confirmed_at` | TIMESTAMPTZ | SÍ | `NULL` | Fecha de confirmación del proveedor |
| `supplier_notes` | TEXT | SÍ | – | Notas internas del proveedor |

---

### Tabla: `purchase_order_items`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `purchase_order_id` | UUID | NO | – | FK → `purchase_orders(id)` |
| `product_id` | UUID | NO | – | FK → `products(id)` |
| `quantity` | DECIMAL(15,4) | NO | – | Cantidad pedida (soporta fracciones por peso/volumen) |
| `received_quantity` | DECIMAL(15,4) | SÍ | `0.0000` | Cantidad recibida (para recepciones parciales) |
| `unit_price` | DECIMAL(15,2) | NO | – | Precio acordado |
| `subtotal` | DECIMAL(15,2) | NO | – | (Cantidad * Precio) |

---

### Tabla: `purchase_invoices`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `supplier_id` | UUID | NO | – | FK → `suppliers(id)` |
| `purchase_order_id` | UUID | SÍ | `NULL` | FK → `purchase_orders(id)` (NULL si es compra directa) |
| `invoice_number` | VARCHAR(50) | NO | – | Número de factura del proveedor |
| `control_number` | VARCHAR(50) | SÍ | – | Número de control fiscal (SENIAT) |
| `issue_date` | DATE | NO | – | Fecha de emisión |
| `exempt_amount` | DECIMAL(15,2) | NO | `0.00` | Monto exento o exonerado de IVA |
| `base_amount` | DECIMAL(15,2) | NO | – | Base imponible gravada |
| `iva_amount` | DECIMAL(15,2) | NO | – | IVA cargado |
| `total` | DECIMAL(15,2) | NO | – | Total de la factura |
| `withholding_islr` | DECIMAL(15,2) | SÍ | `0.00` | Retención ISLR aplicada |
| `withholding_iva` | DECIMAL(15,2) | SÍ | `0.00` | Retención IVA aplicada |
| `retention_voucher_number` | VARCHAR(20) | SÍ | `NULL` | Número de comprobante de retención IVA (Formato SENIAT: `AAAAMM00000001`) |
| `net_payable` | DECIMAL(15,2) | NO | – | Total - Retenciones (monto a pagar) |
| `payment_status` | VARCHAR(20) | NO | `PENDING` | `PENDING`, `PAID`, `PARTIAL` |
| `xml_file` | TEXT | SÍ | – | Ruta del archivo XML generado para SENIAT |

---

## 📦 Módulo 3: Ventas, Clientes, CRM y Cumplimiento SENIAT

### Tabla: `customers`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `rif` | VARCHAR(15) | NO | – | RIF o Cédula (único por empresa) |
| `ci_rif_hash` | VARCHAR(64) | NO | – | Hash determinístico SHA-256/HMAC de Cédula/RIF para *Blind Indexing* |
| `name` | VARCHAR(200) | NO | – | Nombre o Razón Social |
| `email` | VARCHAR(150) | SÍ | – | Correo electrónico |
| `phone` | VARCHAR(20) | SÍ | – | Teléfono |
| `address` | TEXT | SÍ | – | Dirección de facturación |
| `segment` | VARCHAR(30) | SÍ | – | `PREMIUM`, `REGULAR`, `OCASIONAL` (para CRM) |
| `privacy_accepted_at` | TIMESTAMPTZ | SÍ | `NULL` | Fecha y hora de aceptación de política de privacidad y tratamiento de datos |
| `is_active` | BOOLEAN | NO | `true` | Cliente activo/desactivado |

---

### Tabla: `sales_invoices`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `customer_id` | UUID | NO | – | FK → `customers(id)` |
| `branch_id` | UUID | NO | – | FK → `branches(id)` (sucursal que vende) |
| `client_uuid` | UUID | NO | – | `UNIQUE` – Identificador generado en cliente/POS para deduplicación idempotente de ventas offline |
| `parent_invoice_id` | UUID | SÍ | `NULL` | FK → `sales_invoices(id)` (factura afectada en caso de Nota de Crédito o Nota de Débito) |
| `document_type` | VARCHAR(20) | NO | `'INVOICE'` | Tipo de documento fiscal: `INVOICE`, `CREDIT_NOTE`, `DEBIT_NOTE` |
| `invoice_type` | VARCHAR(30) | NO | – | `CREDITO_FISCAL`, `CONSUMO_FINAL`, `EXPORTACION` |
| `invoice_number` | VARCHAR(20) | NO | – | Número correlativo por empresa y año |
| `control_number` | VARCHAR(50) | SÍ | `NULL` | Número de control SENIAT (asignado al fiscalizar) |
| `issue_date` | DATE | NO | – | Fecha de emisión |
| `due_date` | DATE | SÍ | – | Fecha de vencimiento (crédito) |
| `currency_code` | VARCHAR(3) | NO | `'VES'` | Moneda principal de emisión (`VES`, `USD`, `EUR`) |
| `exchange_rate` | DECIMAL(15,4) | NO | `1.0000` | Tasa de cambio BCV aplicada al documento |
| `exempt_amount` | DECIMAL(15,2) | NO | `0.00` | Monto Exento de IVA |
| `taxable_base` | DECIMAL(15,2) | NO | `0.00` | Base Imponible gravada |
| `iva_rate` | DECIMAL(5,2) | NO | `16.00` | Alícuota de IVA aplicada (`16.00`, `8.00`, `15.00`) |
| `iva_amount` | DECIMAL(15,2) | NO | `0.00` | Monto del IVA calculado |
| `igtf_base_amount` | DECIMAL(15,2) | NO | `0.00` | Base imponible sujeta a IGTF (pagos percibidos en divisas) |
| `igtf_amount` | DECIMAL(15,2) | NO | `0.00` | Monto percibido por concepto de IGTF (3%) |
| `total_amount` | DECIMAL(15,2) | NO | – | Total general del documento (`exempt_amount + taxable_base + iva_amount + igtf_amount`) |
| `status` | VARCHAR(30) | NO | `'LOCAL_DRAFT'` | `LOCAL_DRAFT`, `PENDING_FISCALIZATION`, `FISCALIZED`, `PAID`, `CREDITED` |
| `qr_code` | TEXT | SÍ | – | Código QR generado según estándar SENIAT |
| `xml_file` | TEXT | SÍ | – | Ruta del archivo XML firmado |
| `pdf_file` | TEXT | SÍ | – | Ruta del PDF para descarga |

---

### Tabla: `sales_invoice_items`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `invoice_id` | UUID | NO | – | FK → `sales_invoices(id)` |
| `product_id` | UUID | NO | – | FK → `products(id)` |
| `description` | TEXT | SÍ | – | Descripción en el momento de la venta |
| `quantity` | DECIMAL(15,4) | NO | – | Cantidad vendida (soporta fracciones por peso/volumen) |
| `unit_price` | DECIMAL(15,2) | NO | – | Precio unitario |
| `discount` | DECIMAL(15,2) | SÍ | `0.00` | Descuento por línea |
| `subtotal` | DECIMAL(15,2) | NO | – | `(Cantidad * Precio) - Descuento` |
| `tax_amount` | DECIMAL(15,2) | NO | – | IVA de la línea |

---

### Tabla: `sales_invoice_payments`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `invoice_id` | UUID | NO | – | FK → `sales_invoices(id)` |
| `payment_method` | VARCHAR(30) | NO | – | `EFECTIVO_VES`, `EFECTIVO_USD`, `PAGO_MOVIL`, `TRANSFERENCIA`, `PUNTO_VENTA`, `ZELLE`, `BIOPAGO` |
| `currency_code` | VARCHAR(3) | NO | – | Moneda en la que se recibió el pago (`VES`, `USD`, `EUR`) |
| `amount` | DECIMAL(15,2) | NO | – | Monto recibido en la moneda original del pago |
| `exchange_rate` | DECIMAL(15,4) | NO | `1.0000` | Tasa BCV aplicada a la transacción de pago |
| `amount_ves` | DECIMAL(15,2) | NO | – | Equivalente liquidado en Bolívares (`VES`) |
| `applies_igtf` | BOOLEAN | NO | `false` | `true` si el medio/moneda de pago genera percepción de IGTF (3%) |
| `reference` | VARCHAR(100) | SÍ | `NULL` | Número de referencia bancaria, aprobación POS o serial |

---

### Tabla: `customer_interactions`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `customer_id` | UUID | NO | – | FK → `customers(id)` |
| `user_id` | UUID | NO | – | FK → `users(id)` (usuario que atendió) |
| `type` | VARCHAR(20) | NO | – | `CALL`, `EMAIL`, `MEETING`, `NOTE` |
| `subject` | VARCHAR(200) | NO | – | Asunto de la interacción |
| `description` | TEXT | NO | – | Descripción detallada |
| `date_time` | TIMESTAMPTZ | NO | – | Fecha y hora de la interacción |

---

## 📦 Módulo 4: Contabilidad y Fiscal (SENIAT)

### Tabla: `chart_of_accounts`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `code` | VARCHAR(20) | NO | – | Código contable (Ej: 1.1.1) |
| `name` | VARCHAR(200) | NO | – | Nombre de la cuenta |
| `type` | VARCHAR(20) | NO | – | `ASSET`, `LIABILITY`, `EQUITY`, `INCOME`, `EXPENSE` |
| `parent_id` | UUID | SÍ | `NULL` | FK → `chart_of_accounts(id)` (jerarquía) |

---

### Tabla: `accounting_entries`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `entry_date` | DATE | NO | – | Fecha del asiento |
| `description` | TEXT | NO | – | Concepto |
| `reference_type` | VARCHAR(30) | NO | – | `INVOICE`, `PURCHASE`, `PAYMENT`, `ADJUSTMENT` |
| `reference_id` | UUID | NO | – | ID del documento origen |
| `is_balanced` | BOOLEAN | NO | – | Verifica que débito = crédito |

---

### Tabla: `accounting_entry_lines`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `entry_id` | UUID | NO | – | FK → `accounting_entries(id)` |
| `account_id` | UUID | NO | – | FK → `chart_of_accounts(id)` |
| `debit` | DECIMAL(15,2) | SÍ | `0` | Monto débito (0 si es crédito) |
| `credit` | DECIMAL(15,2) | SÍ | `0` | Monto crédito (0 si es débito) |

---

### Tabla: `tax_configs`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `tax_type` | VARCHAR(20) | NO | – | `IVA`, `ISLR`, `IGTF`, `MUNICIPAL` |
| `percentage` | DECIMAL(5,2) | NO | – | Porcentaje (Ej: 16.00, 8.00, 15.00, 3.00) |
| `effective_date` | DATE | NO | – | Fecha desde la cual aplica |
| `is_active` | BOOLEAN | NO | `true` | Configuración activa/desactivada |

---

### Tabla: `fiscal_reports`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `report_type` | VARCHAR(20) | NO | – | `LIBRO_COMPRAS`, `LIBRO_VENTAS`, `DECLARACION_IVA`, `DECLARACION_IGTF` |
| `period_year` | INTEGER | NO | – | Año fiscal |
| `period_month` | INTEGER | NO | – | Mes fiscal |
| `file_url` | TEXT | NO | – | Ruta del archivo generado (XML/CSV/PDF) |
| `generated_by` | UUID | NO | – | FK → `users(id)` |
| `generated_at` | TIMESTAMPTZ | NO | – | Fecha de generación |

---

## 📦 Módulo 5: Recursos Humanos (Básico)

### Tabla: `employees`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `user_id` | UUID | SÍ | `NULL` | FK → `users(id)` (si tiene acceso al sistema) |
| `first_name` | VARCHAR(100) | NO | – | Nombre |
| `last_name` | VARCHAR(100) | NO | – | Apellido |
| `ci` | VARCHAR(15) | NO | – | Cédula de Identidad (única por empresa) |
| `phone` | VARCHAR(20) | SÍ | – | Teléfono |
| `email` | VARCHAR(150) | SÍ | – | Correo personal |
| `position` | VARCHAR(100) | NO | – | Cargo |
| `department` | VARCHAR(100) | SÍ | – | Departamento |
| `hire_date` | DATE | NO | – | Fecha de ingreso |
| `salary` | DECIMAL(15,2) | NO | – | Salario mensual |
| `bank` | VARCHAR(50) | SÍ | – | Banco para nómina |
| `account_number` | VARCHAR(30) | SÍ | – | Número de cuenta |
| `is_active` | BOOLEAN | NO | `true` | Empleado activo/desactivado |

---

### Tabla: `payrolls`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `period_start` | DATE | NO | – | Inicio del período |
| `period_end` | DATE | NO | – | Fin del período |
| `total_amount` | DECIMAL(15,2) | NO | – | Suma de todos los conceptos |

---

### Tabla: `payroll_items`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `payroll_id` | UUID | NO | – | FK → `payrolls(id)` |
| `employee_id` | UUID | NO | – | FK → `employees(id)` |
| `concept_type` | VARCHAR(20) | NO | – | `BASIC`, `BONUS`, `DEDUCTION` |
| `concept_name` | VARCHAR(100) | NO | – | Ej: Sueldo Base, Bono de Alimentación, SSO |
| `amount` | DECIMAL(15,2) | NO | – | Monto del concepto |

---

## 📦 Módulo 6: B2B y Portal de Proveedores

*Este módulo permite la comunicación directa entre el comprador y el proveedor dentro del sistema (solicitudes, cotizaciones y mensajería con integridad referencial estricta).*

### Tabla: `supplier_portal_users`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `supplier_id` | UUID | NO | – | FK → `suppliers(id)` |
| `name` | VARCHAR(100) | NO | – | Nombre del contacto |
| `email` | VARCHAR(150) | NO | – | Correo (único para login en el portal) |
| `password` | TEXT | NO | – | Hash de contraseña |
| `role` | VARCHAR(30) | NO | – | `SALES`, `DESPATCH`, `ADMIN` |
| `is_active` | BOOLEAN | NO | `true` | Usuario activo/desactivado |
| `last_login_at` | TIMESTAMPTZ | SÍ | `NULL` | Último acceso |

---

### Tabla: `supplier_catalog`
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` (nuestra empresa) |
| `supplier_id` | UUID | NO | – | FK → `suppliers(id)` |
| `product_id` | UUID | NO | – | FK → `products(id)` (producto local) |
| `supplier_sku` | VARCHAR(50) | NO | – | Código que usa el proveedor para ese producto |
| `supplier_price` | DECIMAL(15,2) | NO | – | Precio de lista del proveedor |
| `lead_time_days` | INTEGER | SÍ | – | Tiempo de entrega estimado (días) |
| `is_active` | BOOLEAN | NO | `true` | Catálogo activo/desactivado |

---

### Tabla: `b2b_quotes` (Cotizaciones del Proveedor)
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `supplier_id` | UUID | NO | – | FK → `suppliers(id)` |
| `purchase_order_id` | UUID | NO | – | FK → `purchase_orders(id)` (a qué OC responde) |
| `quote_number` | VARCHAR(50) | NO | – | Número de cotización del proveedor |
| `valid_until` | DATE | SÍ | – | Fecha de validez de la oferta |
| `status` | VARCHAR(20) | NO | `DRAFT` | `DRAFT`, `SENT`, `ACCEPTED`, `REJECTED` |
| `items_json` | JSONB | NO | – | Detalle de productos, precios y plazos (estructura flexible) |
| `created_by_supplier` | UUID | NO | – | FK → `supplier_portal_users(id)` |

---

### Tabla: `b2b_messages` (Mensajería entre Comprador y Proveedor)
| Campo | Tipo | Nulo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | NO | `gen_random_uuid()` | PK |
| `company_id` | UUID | NO | – | FK → `companies(id)` |
| `purchase_order_id` | UUID | NO | – | FK → `purchase_orders(id)` |
| `sender_type` | VARCHAR(20) | NO | – | `BUYER` o `SUPPLIER` |
| `buyer_user_id` | UUID | SÍ | `NULL` | FK → `users(id)` (obligatorio cuando `sender_type = 'BUYER'`) |
| `supplier_user_id` | UUID | SÍ | `NULL` | FK → `supplier_portal_users(id)` (obligatorio cuando `sender_type = 'SUPPLIER'`) |
| `message` | TEXT | NO | – | Contenido del mensaje |
| `is_read` | BOOLEAN | NO | `false` | Leído/No leído |
| `created_at` | TIMESTAMPTZ | NO | `CURRENT_TIMESTAMP` | Fecha del mensaje |

---

## 🔗 Relaciones Clave (Resumen)

- `companies` → `branches` (1:N)
- `companies` → `users` (1:N)
- `companies` → `products` (1:N)
- `companies` ↔ `suppliers` (Puente B2B vía `suppliers.linked_company_id`)
- `products` → `stock_movements` (1:N)
- `suppliers` → `purchase_orders` (1:N)
- `customers` → `sales_invoices` (1:N)
- `sales_invoices` → `sales_invoices` (1:N recursiva vía `parent_invoice_id` para Notas de Crédito/Débito)
- `sales_invoices` → `sales_invoice_items` (1:N)
- `sales_invoices` → `sales_invoice_payments` (1:N para pagos mixtos e IGTF)
- `accounting_entries` → `accounting_entry_lines` (1:N)
- `audit_trail` → `users` / `supplier_portal_users` (N:1, inmutable *append-only*)
- `purchase_orders` → `b2b_quotes` (1:1)
- `purchase_orders` → `b2b_messages` (1:N, con claves foráneas explícitas `buyer_user_id` y `supplier_user_id`)

---

## 📝 Notas Adicionales

- **Multitenencia:** Todas las tablas operativas incluyen `company_id` para aislar datos por empresa (complementado con Row-Level Security en PostgreSQL 16+).
- **Auditoría Inmutable:** Los campos `created_by` y `updated_by` se llenan automáticamente con el ID del usuario autenticado. La tabla `audit_trail` es estrictamente *append-only* (sin `updated_by`, `updated_at` ni `deleted_at`) para garantizar integridad forense.
- **Cumplimiento SENIAT e Idempotencia Offline:** Las tablas `sales_invoices`, `sales_invoice_payments` y `purchase_invoices` soportan operación bimoneda (`VES`/`USD`/`EUR` tasa BCV), cálculo desglosado de exentos, alícuotas de IVA (`16%`, `8%`, `15%`), percepción de IGTF (`3%`), notas de crédito/débito referenciadas (`parent_invoice_id`) y deduplicación de transacciones POS offline mediante `client_uuid`.
- **Integridad Referencial B2B:** En `b2b_messages`, se recomienda acompañar las claves foráneas anulables (`buyer_user_id` y `supplier_user_id`) con una restricción `CHECK` a nivel de tabla para garantizar que exactamente uno de los dos campos esté poblado en coherencia con `sender_type`[cite: 1].