# 📐 Praxis ERP/CRM - Arquitectura de software

**Versión:** 2.1  
**Fecha:** 2026-12-08  
**Base de Datos:** PostgreSQL 16+ (UUIDs, JSONB)
**Cache / Colas** Redis
**Framework Backend:** Laravel 11 (PHP 8.2)  
**Framework Frontend:** React 18 + TypeScript + Tailwind CSS + Headless UI + Radix UI + Zustand + React Query
**Infraestructura:** Docker + Docker Compose

---

## 1. Visión General de la Arquitectura (Híbrida: Cloud SaaS + Offline-First)

Praxis ERP/CRM opera bajo un modelo **SaaS multi-tenant en la nube** con una capa de resiliencia para el contexto venezolano (cortes de internet, fluctuaciones eléctricas y disponibilidad intermitente). El núcleo de negocio, la fiscalización oficial y la contabilidad viven en la nube; la aplicación de página única (SPA) conserva una copia operativa mínima en el navegador para permitir ventas y consultas básicas cuando no hay conexión 

![Diagrama de Arquitectura Praxis ERP/CRM](../assets/praxis_architecture.png)

**Servicios principales en Docker Compose:**

| Servicio | Rol |
| :--- | :--- |
| **nginx** | Reverse proxy, TLS y enrutamiento hacia la API. |
| **app** | Contenedor PHP-FPM con Laravel 11 |
| **queue** | Workers de Redis para jobs fiscales, correos, sincronización y webhooks |
| **scheduler** | Ejecución de tareas programadas (BCV, reportes, reintentos fiscales). |
| **postgres** | PostgreSQL 16+ con UUIDs, JSON e indices GIN. |
| **redis** | Cache, colas, locks dstribuidos y rate limiting |

**Principios de la arquitectura híbrida:**

- **Cloud autoritativo:** PostgreSQL en la nube es la fuente de la verdad para facturación fiscal, contabilidad, auditoría y multi-tenant.
- **Offline controlado:** La SPA usa IndexedDB para catálogo clientes, tasa BCV, del día y ventas locales pendientes. No se considera una factura fiscalmente emitida hasta que el proveedor fiscal autorizado devuelva número de control, firma y QR.
- **Idempotencia:** Cada venta offline lleva `client-uuid`; el backend deduplica por ese identificador para evitar duplicados al sincronizar. 
- **Reitentos asíncronos: Redis + Jobs gestionan la fiscalización, webhooks y reintentos ante fallos temporales de la imprenta digital o del agente local.

## 2. Estructura de Carpetas Actualizada

## 2.1 Backend (`app/` — Laravel 11 Clean Architecture / DDD)

``` txt
app/
├── Console/
│   └── Commands/                        # Comandos Artisan: procesos fiscales, BCV, sincronización
├── Exceptions/                          # Excepciones personalizadas del dominio
├── Http/
│   ├── Controllers/
│   │   └── Api/
│   │       └── V1/
│   │           ├── Auth/                # Login, refresh, 2FA, logout
│   │           ├── Inventory/           # Productos, categorías, marcas, movimientos
│   │           ├── Sales/               # Clientes, facturas, CRM
│   │           ├── Purchasing/          # Proveedores, órdenes de compra internas
│   │           ├── Fiscal/              # Libros, retenciones, reportes SENIAT
│   │           ├── Accounting/          # Plan de cuentas, asientos
│   │           ├── SupplierPortal/      # Módulo B2B: auth, órdenes, cotizaciones, mensajes
│   │           └── Webhooks/            # 🆕 Callbacks de imprenta digital, pagos y agentes
│   ├── Middleware/
│   │   ├── IdentifyTenant.php           # 🆕 Resolución y contexto del tenant
│   │   └── VerifySupplier.php           # 🆕 Control de acceso al portal B2B
│   └── Requests/                        # Form Requests: validación estricta de entrada
├── Models/
│   ├── Concerns/
│   │   └── BelongsToTenant.php          # 🆕 Global Scope por company_id
│   └── ...                              # Modelos Eloquent y relaciones
├── Repositories/
│   ├── Contracts/                       # Interfaces de repositorios
│   └── Eloquent/                        # Implementaciones concretas
├── Services/
│   ├── Inventory/
│   ├── Sales/
│   ├── Purchasing/
│   ├── Fiscal/
│   │   ├── Adapters/                    # 🆕 DigitalPrinterAdapter, FiscalMachineAgentAdapter
│   │   └── Contracts/                   # 🆕 FiscalProviderInterface
│   ├── Accounting/
│   ├── Onboarding/
│   │   └── SectorConfiguratorService.php # 🆕 Configuración multisectorial dinámica
│   └── B2B/                             # 🆕 QuoteService, MessagingService, SupplierOrderService
├── DTOs/
│   ├── Inventory/
│   ├── Sales/
│   ├── Fiscal/                          # 🆕 FiscalInvoiceDTO, FiscalResultDTO
│   └── B2B/
├── Events/                              # Eventos de dominio: InvoiceFiscalized, OrderConfirmed
├── Listeners/                           # Listeners: asientos contables, notificaciones
├── Jobs/                                # Jobs asíncronos: fiscalización, reintentos, webhooks
└── Mail/                                # Clases de correo
``` 

## 2.2 Frontend (`src/` — React 18 + TypeScript)

``` txt
src/
├── api/                                 # Clientes Axios y queries React Query
│   ├── auth/
│   ├── inventory/
│   ├── sales/
│   ├── purchasing/
│   ├── fiscal/
│   └── b2b/
│       ├── quotes.ts
│       ├── orders.ts
│       └── messages.ts
├── assets/                              # Imágenes, iconos, fuentes SVG
├── components/
│   ├── ui/                              # Componentes atómicos: Headless UI + Radix
│   ├── layout/                          # Sidebar, Header, Footer
│   ├── dynamic-forms/                   # 🆕 Formularios dinámicos según schema JSONB
│   └── modules/
│       ├── Dashboard/
│       ├── Inventory/
│       ├── Sales/
│       ├── Purchasing/
│       │   ├── Internal/                # Vistas del comprador
│       │   └── SupplierPortal/          # Vistas del proveedor B2B
│       ├── Fiscal/
│       └── Accounting/
├── config/                              # Variables de entorno y configuración global
├── hooks/                               # useAuth, useB2B, useOfflineSync
├── lib/                                 # React Query, Axios interceptors, PWA
├── offline/                             # 🆕 Offline-First
│   ├── db.ts                            # Dexie.js: catálogo, clientes, BCV, ventas
│   ├── syncQueue.ts                     # Cola de sincronización idempotente
│   ├── repositories/                    # Repositorios locales offline
│   └── serviceWorker.ts                 # Registro y ciclo de vida del SW
├── routes/                              # React Router
├── store/                               # Zustand: usuario, empresa, notificaciones
├── types/                               # Tipos globales TypeScript
└── utils/                               # Formateo de moneda, validación RIF, cálculos fiscales
```

## 3. Estrategia Multi-Tenant y Excepción B2B

## 3.1 Aislamiento estricto por `company_id`

Praxis usa **base de datos compartida con aislamiento lógico estricto** por `company_id.` (UUID), índices compuestos y claves foráneas. Las tablas críticas usan UUID como PK y columnas JSONB para atributos dinámicos.

**Mecanismos de aislamiento:**

| Mecanismo | Implementación |
| :--- | :--- |
| **Resolución del tenant** | Middleware `IdentifyTenant` a partir de subdominio, header `x-Tenant` o claim del token Sanctum. |
| **Contexto de tenant** | Servicio `TenantContext` inyectado en contenedor; expone `company_id` y configuración del tenant. |
| **Filtro automático** | Trait `BelongsToTenant` aplica Global Scope `where company_id = TenantContext::id()`. |
| **RBAC multi-tenant** | `spatie/laravel-permission` con equipos/tenant scope; roles y permisos por `company_id`. |
| **Jobs y eventos** | Serializan `company_id` y restauran `TenantContext` antes de ejecutar lógica. |
| **Auditoría** | `audit_trail` registra `company_id`, actor, IP, acción y cambios `old_data` / `new_data`. |

**Trait Base:**

```php
trait BelongsToTenant
{
    protected static function bootBelongsToTenant(): void
    {
        static::addGlobalScope('tenant', function (Builder $builder) {
            if ($companyId = app(TenantContext::class)->id()) {
                $builder->where($builder->getModel()->getTable().'.company_id', $companyId);
            }
        });

        static::creating(function (Model $model) {
            if (! $model->company_id && $companyId = app(TenantContext::class)->id()) {
                $model->company_id = $companyId;
            }
        });
    }
}
```

## 3.2 Excepción controlada: `SupplierPortal` (B2B)

El portal de proveedores rompe de forma **controlada y auditada** el aislamiento por `company_id`, porque un proveedor debe gestionar órdenes de compra, cotizaciones y mensajes de **múltiples comercios cliente** desde un solo acceso.

**Reglas de la excepción B2B:**

- El proveedor se autentica con un guard/contexto propio (`supplier_user`) y middleware `VerifySupplier`.

- Las consultas B2B usan repositorios dedicados que aplican `withoutGlobalScope(BelongsToTenant::class)` solo sobre entidades donde `supplier_id = auth('supplier')->id()`.

- Cada operación valida políticas: el proveedor solo ve órdenes, cotizaciones y mensajes dirigidos a su `supplier_id`.

- Las acciones B2B se auditan con `actor_type = supplier_user, actor_id, company_id` del comercio afectado y `record_id`.

- Nunca se exponen datos de otros proveedores ni de otros tenants no relacionados con la orden.

``` php
// Ejemplo conceptual: consulta B2B acotada por proveedor autenticado
$orders = PurchaseOrder::withoutGlobalScope(BelongsToTenant::class)
    ->where('supplier_id', auth('supplier')->id())
    ->whereIn('status', ['SENT', 'CONFIRMED'])
    ->paginate();
```

## 4. Arquitectura Multisectorial Dinámica (Onboarding Configurador)

`SectorConfiguratorService` adapta Praxis al rubro del gerente durante el onboarding. No se crean módulos separados por sector; se configura el mismo núcleo mediante **roles, permisos, unidades, categorías, perfiles fiscales y esquemas de atributos JSONB**.

## 4.1 Responsabilidades del `SectorConfiguratorService`

1. Recibe `Company` y `sector` (`PHARMACY`, `BAKERY`, `AUTO_PARTS`, etc.).

2. Crea roles y permisos iniciales por tenant.

3. Configura categorías, unidades de medida y reglas de redondeo/fracciones.

4. Define el esquema de custom_attributes en company_settings.sector_schema (JSONB).

5. Configura perfiles fiscales por defecto: IVA 8% reducida / 15% adicional, exentos, IGTF 3% para divisas.

6. Publica el esquema para que React renderice formularios dinámicos.

## 4.2 Ejemplos por sector 

| Sector | Atributos JSONB principales |
| :--- | :--- |
| **PHARMACY** | `lote, vencimiento, principio_activo, registro_sanitario` |
| **BAKERY** | `receta, rendimiento, fraccion_decimal, exento_iva` |
| **AUTO_PARTS** | `codigo_oem, compatibilidad, marca_vehiculo, modelo_anio` |

**Ejemplo de esquema JSONB**

```json
{
    "sector": "PHARMACY",
    "attributes": [
        { "key": "lote", "type": "string", "required": true, "indexed": true },
        { "key": "vencimiento", "type": "date", "required": true, "indexed": true },
        { "key": "principio_activo", "type": "string", "required": false }
    ]
}
```

**Frontend:** `src/components/dynamic-forms/` renderiza los campos según el schema. 
**Backend:** los `FormRequest` validan el schema y los valores; PostgreSQL usa índices GIN sobre `custom_attributes` para búsquedas eficientes.

## 5. Capa de Integración Fiscal (Patrón Strategy / Adapter — SENIAT)

Praxis **no genera ni asigna números de control fiscales por cuenta propia.** El número de control oficial, la firma electrónica y el QR provienen de un proveedor autorizado: una **Imprenta Digital** (Providencia SNAT/2024/000102) o una **máquina fiscal homologada** a través de un agente local.

## 5.1 Contrato `FiscalProviderInterface`

```php 
interface FiscalProviderInterface 
{
    public function
issue(FiscalinvoiceDTO $invoice):
FiscalResultDTO;

    public function status(string $providerReference): FiscalStatusDTO;
}
```

`FiscalResultDTO` incluye: 

- `controlNumber` (número de control oficial)

- `qrPayload`

- `signatureHash`

- `xmlPath`

- `providerReference`

- `issuedAt`

## 5.2 Implementaciones intercambios 

| Adaptador | Uso | Comunicación |
| :--- | :--- | :-- | 
| **DigitalPrinterAdapter** | Imprenta Digital autorizada por el SENIAT. | API REST con autenticación, firma y webhooks de confirmación. |
| **FiscalMachineAdapter** | Máquina fiscal física homologada | Websockets / HTTPS local (`localhost`) contra un Agente Local instalado en la PC de caja: el agente controla Serial/USB. |

La selección se realiza por configuración del tenant(`fiscal.provider`), sin cambiar los casos de uso de ventas.

## 5.3 Ciclo de vida de una factura

![Diagrama del ciclo de vida de una factura](../assets/invoice_life_cycle.png)
![Diagrama del ciclo de vida de una factura](../assets/invoice_life_cycle2.png)

**Desglose fiscal obligatorio:** Monto Exento, Base Imponible, IVA 8% reducida / 15% adicional e IGTF (3% para pagos en divisas). Los campos oficiales se almacenan de forma inmutable; cualquier corrección se gestiona mediante nota de crédito/débito y auditoría

## 6. Estrategia Offline-First y Contingencia Fiscal

La SPA funcion como **PWA** con Service Worker e IndexedDB (`Dexie.js`). El objetivo es permitir operación básica sin internet, sn comprometer la validez fiscal ni la idempotencia.

## 6.1 Datos almacenados localmente 

| Tabla Dexie | Contenido |
| :--- | :--- | 
| **catalog** | Productos, precios, impuestos y atributos dinámicos. |
| **customers** | Clientes y RIF para ventas rápidas. |
| **bcvRates** | Tasa BCV del día e histórico reciente. |
| **sales** | Ventas locales con estado y `client_uuid`. |
| **syncQueue** | Operaciones pendientes de envío al backend. |

## 6.2 Flujo de venta offline

1. El usuario registra la venta sin conexión. Se genera un client_uuid (UUID v4) y la venta queda en estado LOCAL_DRAFT.

2. La operación se encola en syncQueue con payload idempotente.

3. Al recuperar conexión, el Service Worker / hook useOfflineSync envía la cola al backend.

4. El backend deduplica por client_uuid (índice único). Si ya existe, responde idempotentemente.

5. La venta se crea como borrador fiscal y se encola un Job de fiscalización.

6. Si el proveedor fiscal no está disponible, la factura queda en PENDING_FISCALIZATION y se reintenta; no se marca como fiscalizada hasta recibir número de control, firma y QR.

7. Al fiscalizarse, se almacena inmutablemente y se genera el asiento contable.

``` ts
type SyncQueueItem = {
    id: string;
    clientUuid: string;
    type: 'SALE_CREATE' | 'CUSTOMER_UPDATE';
    payload: unknown;
    status: 'PENDING' | 'SYNCING' | 'FAILED';
    retries: number;
    createdAt: string;
}
```

**Resolución de conflictos:** el servidor es autoritativo para catálogo y precios; las ventas se deduplican por `client_uuid;` los errores de fiscalización se reintentan con backoff exponencial y quedan visibles en el panel de contingencia.

## 7. Flujo de Seguridad y Auditoría

## 7.1 Autenticación

- **Laravel Sanctum** con Access Tokens de corta duración **(15–30 minutos)** y Refresh Tokens rotativos con detección de reutilización.

- **Alternativa para SPA:** cookies `HttpOnly + SameSite=Strict` y CSRF token en `X-XSRF-TOKEN`.

- **2FA obligatorio** para roles administrativos y financieros.

Rate limiting en login y endpoints críticos.

## 7.2 RBAC multi-tenant

- `spatie/laravel-permission` con scope por `company_id`.

- Roles base: `Admin`, `Gerente`, `Almacenista`, `Vendedor`, `Proveedor`.

- Permisos granulares por módulo y acción.

- El portal B2B usa `VerifySupplier` y políticas específicas por `supplier_id`.

## 7.3 Auditoría inmutable

- Eloquent Observers registran automáticamente en `audit_trail` las operaciones `CREATE`, `UPDATE`, `DELETE`, `LOGIN`, `EXPORT`.

- La tabla es **append-only**: solo `INSERT`; a nivel de base de datos se revocan `UPDATE` y `DELETE`.

- Campos: `company_id`, `user_id`, `actor_type`, `ip_address`, `user_agent`, `action`, `table_name`, `record_id`, `old_data`, `new_data`.

- Retención mínima: **10 años**, conforme al Código de Comercio y el COT.

![Diagrama de secuencia](../assets/sequenceDiagram.png)

