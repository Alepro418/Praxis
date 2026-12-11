# 📖 Glosario de Términos - Praxis ERP/CRM v2.1
Versión: 2.1
Fecha: 2026-12-11
Autor: Equipo de Arquitectura Praxis

Este glosario define los términos técnicos, fiscales y comerciales utilizados en el proyecto.

**Términos Técnicos**

| Término | Definición |
| :--- | :--- |
| **API** | Application Programming Interface. Interfaz que permite la comunicación entre el frontend (React) y el backend (Laravel). |
| **SaaS** | Software as a Service. Modelo de distribución donde el software se licencia por suscripción y se accede vía web. Praxis opera como SaaS multi-tenant en la nube, con resiliencia Offline-First en el cliente. | 
| **Laravel Sanctum & Refresh Tokens Rotativos** | Esquema de autenticación de Praxis. Emite **Access Tokens opacos de corta duración (15–30 minutos) y Refresh Tokens rotativos** con detección de reutilización; alternativamente usa cookies `HttpOnly` + `SameSite=Strict` para la SPA. Sustituye al antiguo esquema JWT de 8 horas. El portal B2B usa un guard independiente (`supplier_user`). |
| **UUID** | Universally Unique Identifier. Identificador único de 128 bits (ej. `123e4567-e89b-12d3-a456-426614174000`). Se usa como clave primaria en lugar de autoincrementales. |
| **RBAC** | Role-Based Access Control. Sistema de control de acceso basado en roles, implementado con `spatie/laravel-permission` y scope por `company_id` (multi-tenant). |
| **2FA** | Two-Factor Authentication. Autenticación de dos factores (TOTP vía Google Authenticator), obligatoria para roles administrativos y financieros. |
| **ORM** | Object-Relational Mapping. Técnica de programación para convertir datos entre sistemas de tipos incompatibles (Eloquent en Laravel). |
| **DTO** | Data Transfer Object. Objeto que transporta datos entre procesos, sin lógica de negocio. |
| **ERD** | **Entity-Relationship* Diagram. Diagrama que muestra las relaciones entre las tablas de la base de datos. |
| **Offline-First / PWA (IndexedDB / Dexie.js)** | Estrategia de resiliencia donde la SPA React funciona como **Progressive Web App** y conserva catálogo, clientes y tasa BCV del día en **IndexedDB** (vía `Dexie.js`). Permite operar la caja sin conexión y sincronizar después mediante una cola (`syncQueue`) con Service Workers. |
| **Idempotencia (`client_uuid`)** | Propiedad que garantiza que una operación repetida (ej. reenvío de una venta offline) produzca el mismo resultado sin duplicar registros. Praxis usa `client_uuid` (UUID v4 generado en el cliente) con índice único por tenant; el backend deduplica y responde idempotentemente. |
| **Blind Indexing (`HMAC-SHA256`)** | Técnica que permite búsquedas SQL (`WHERE`) sobre datos cifrados. El valor original se cifra (AES-256) y se acompaña de un hash HMAC-SHA256 en una columna indexada (`email_hash`, `ci_rif_hash`), evitando descifrar cada registro para buscar. |
| **JSONB & Índices GIN** | Tipo de dato nativo de PostgreSQL 16+ que almacena JSON binario eficiente. Se indexa con GIN para búsquedas rápidas. Praxis lo usa en `sector_schema`, `custom_attributes` e `items_json` para soportar atributos dinámicos multisectoriales. |
| **Append-Only (Inmutabilidad)** | Propiedad de una tabla que solo permite `INSERT`, prohibiendo `UPDATE` y `DELETE` a nivel de permisos de base de datos. En Praxis aplica a `audit_trail` y a los campos fiscales inmutables de facturas (`control_number`, `signature_hash`, `qr_code`, `xml_file`). |

**Términos Fiscales y Legales (Venezuela)**

| Término | Definición |
| :--- | :--- |
| **RIF** | Registro de Información Fiscal. Número único que identifica a personas naturales o jurídicas ante el SENIAT. |
| **SENIAT** | Servicio Nacional Integrado de Administración Aduanera y Tributaria. Ente encargado de la recaudación de impuestos en Venezuela. | 
| **IVA** | Impuesto al Valor Agregado. Impuesto indirecto que grava el consumo. En Venezuela contempla **alícuota general del 16%, alícuota reducida del 8%** (bienes y servicios específicos), **alícuota adicional suntuaria del 15% y productos/servicios exentos** (ej. alimentos básicos). Praxis modela `iva_rate`, `exempt_amount` y `is_tax_exempt` por producto |
| **IGTF (3%)** | Impuesto a las Grandes Transacciones Financieras. Tributo del 3% aplicable a pagos realizados en divisas (USD/EUR) u otras monedas extranjeras. Praxis calcula automáticamente `igtf_base_amount` e `igtf_amount` por línea de pago en `sales_invoice_payments` (`applies_igtf`). |
| **ISLR** | *Impuesto sobre la Renta*. Impuesto directo que grava la renta de personas y empresas. |
| **Factura Digital / Electrónica** | Documento tributario emitido en formato digital (XML/PDF) que cumple con los requisitos legales del SENIAT. El **número de control, la firma electrónica y el código QR provienen de una Imprenta Digital autorizada** bajo la **Providencia SNAT/2024/000102** (facturación digital) o de una **Máquina Fiscal homologada** vía Agente Local. **Praxis no genera ni asigna números de control por cuenta propia**; los recibe y almacena de forma inmutable. |
| **Imprenta Digital** | Proveedor autorizado por el SENIAT para emitir documentos fiscales digitales. Praxis se integra vía API REST (`DigitalPrinterAdapter`) para obtener número de control, firma y QR. |
| **Nota de Crédito / Débito** | Documentos fiscales que ajustan una factura ya emitida sin borrarla. La **Nota de Crédito** (`CREDIT_NOTE`) disminuye el monto (devoluciones, descuentos posteriores); la **Nota de Débito** (`DEBIT_NOTE`) lo incrementa (ajustes, fletes). Ambas referencian la factura original mediante `parent_invoice_id`, cumpliendo la inmutabilidad tributaria del COT. |
| **Tasa Oficial BCV** | Tasa de cambio publicada por el **Banco Central de Venezuela** para operaciones en moneda extranjera. Praxis la consume (API o scraping controlado) y la almacena en `exchange_rates` (`currency_code`, `rate_to_ves`, `effective_date`, `source = BCV`) para soportar operación bimoneda (VES + USD/EUR). |
| **Archivo TXT de Retenciones (SNAT/2025/000054)** | Archivo de texto con formato oficial exigido por el SENIAT para las **declaraciones quincenales de retenciones de IVA e ISLR** de los Contribuyentes Especiales. Praxis lo genera desde `/fiscal/retentions/txt` con el período (`period_year`, `period_month`, `period_quincena`) y numeración correlativa `AAAAMM00000001`. |
| **Habeas Data (Arts. 28 y 60 CRBV)** | Derecho constitucional que permite a toda persona acceder, actualizar, rectificar o solicitar la eliminación de sus datos personales en registros públicos o privados. Praxis lo implementa con consentimiento (`privacy_accepted_at`) y procedimientos de anonimización, **respetando la excepción de inmutabilidad tributaria del COT**: no se anonimizan ni eliminan datos vinculados a facturas o documentos fiscales emitidos (RIF, razón social, montos). |
| **Libro de Compras** | Registro cronológico de todas las compras realizadas por la empresa. Se utiliza para calcular el IVA Crédito Fiscal. |
| **Libro de Ventas** | Registro cronológico de todas las ventas realizadas. Se utiliza para calcular el IVA Débito Fiscal. |
| **Retención** | Porcentaje del monto de una transacción que el comprador descuenta y entrega al SENIAT en nombre del vendedor (puede ser ISLR o IVA). Praxis emite el **Comprobante de Retención** con numeración correlativa `AAAAMM00000001`. |
| **Régimen Especial** | Categoría de contribuyentes con obligaciones fiscales particulares (ej. contribuyentes especiales con declaraciones quincenales de retenciones). |
| **COT (Código Orgánico Tributario)** | Ley que regula las obligaciones formales y los plazos de conservación de documentos fiscales en Venezuela. Prohíbe alterar o destruir registros tributarios históricos (RIF, razón social, montos) mientras esté vigente la obligación tributaria, y establece la retención de 10 años en concordancia con el Art. 44 del Código de Comercio. |

**Términos Comerciales y de Gestión**

| Término | Definición |
| :--- | :--- |
| **ERP** | Enterprise Resource Planning. Sistema de planificación de recursos empresariales que integra todos los departamentos (finanzas, RRHH, inventario). |
| **CRM** | Customer Relationship Management. Sistema de gestión de relaciones con los clientes (ventas, marketing, soporte). |
| **OC** | Orden de Compra. Documento emitido por el comprador para solicitar productos a un proveedor. |
| **SKU** | **Stock Keeping Unit*. Código alfanumérico único que identifica un producto para su control de inventario. |
| **B2B** | **Business to Business*. Modelo de negocio donde las transacciones ocurren entre empresas (ej. nuestro portal de proveedores). |
| **Lead Time** | Tiempo que transcurre desde que se realiza un pedido hasta que se recibe la mercancía. |
| **Multitenencia** | Arquitectura de software donde una sola instancia del sistema sirve a múltiples empresas (inquilinos), manteniendo sus datos aislados. En Praxis se implementa con `company_id`, middleware `IdentifyTenant` y el Global Scope `BelongsToTenant`. |
| **Onboarding Multisectorial Dinámico** | Proceso de configuración inicial que adapta Praxis al rubro del gerente mediante el SectorConfiguratorService. Sin desplegar módulos separados, configura roles, categorías, unidades y el esquema sector_schema (JSONB) para sectores como PHARMACY (lotes, vencimientos, principio activo), BAKERY (recetas, fracciones decimales, exentos) o AUTO_PARTS (códigos OEM, compatibilidad). |
| **Puente B2B (`linked_company_id`)** | Mecanismo que vincula un `supplier` con una `company` ya registrada en Praxis, de modo que las órdenes de compra, cotizaciones y mensajes lleguen automáticamente al tenant del proveedor. Rompe de forma **controlada y auditada** el aislamiento multi-tenant solo para las operaciones B2B vinculadas, garantizando integridad referencial y trazabilidad. |
| **** |  |