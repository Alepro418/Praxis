# 📡 Contrato de API - Praxis ERP/CRM v2.0

**Versión:** 1.0  
**Base URL:** `https://api.praxis-erp.com/api/v1`  
**Autenticación:** JWT (Bearer Token) vía `Authorization: Bearer <token>`  
**Formato:** `application/json`

---

## 🔐 Módulo de Autenticación (`/auth`)

| Método | Endpoint | Descripción | Autenticación |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Inicio de sesión de usuario interno | No |
| `POST` | `/auth/logout` | Cerrar sesión | Sí |
| `GET` | `/auth/me` | Obtener datos del usuario autenticado | Sí |
| `POST` | `/auth/2fa/enable` | Activar autenticación de dos factores | Sí |
| `POST` | `/auth/2fa/verify` | Verificar código 2FA | Sí |

**Ejemplo Login:**
```json
// Request
{ "email": "admin@praxis.com", "password": "secret" }

// Response
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": "uuid", "name": "Admin", "email": "admin@praxis.com" }
  }
}

 Módulo de Inventario (/inventory)

Método	Endpoint	Descripción	Autenticación
GET	/products	Listar productos (paginado + búsqueda)	Sí
POST	/products	Crear nuevo producto	Sí
GET	/products/{id}	Obtener detalle de producto	Sí
PUT	/products/{id}	Actualizar producto	Sí
DELETE	/products/{id}	Eliminar producto (soft-delete)	Sí
GET	/categories	Listar categorías	Sí
POST	/categories	Crear categoría	Sí
GET	/stock/movements	Listar movimientos de stock	Sí
POST	/stock/adjust	Realizar ajuste de inventario	Sí

Módulo de Ventas y Clientes (/sales)

Método	Endpoint	Descripción	Autenticación
GET	/customers	Listar clientes	Sí
POST	/customers	Crear cliente	Sí
GET	/invoices	Listar facturas electrónicas	Sí
POST	/invoices	Crear factura electrónica (genera XML/QR)	Sí
GET	/invoices/{id}	Obtener detalle de factura	Sí
POST	/invoices/{id}/cancel	Anular factura (requiere motivo)	Sí
GET	/invoices/{id}/pdf	Descargar PDF de la factura	Sí
GET	/invoices/{id}/xml	Descargar XML (SENIAT)	Sí

📦 Módulo de Compras y B2B (/purchasing)

Método	Endpoint	Descripción	Autenticación
GET	/suppliers	Listar proveedores	Sí
POST	/suppliers	Crear proveedor	Sí
GET	/purchase-orders	Listar órdenes de compra	Sí
POST	/purchase-orders	Crear orden de compra (estado DRAFT)	Sí
PUT	/purchase-orders/{id}/send	Enviar OC al proveedor (cambia a SENT)	Sí
PUT	/purchase-orders/{id}/receive	Recibir mercancía (actualiza stock)	Sí
🆕 Portal del Proveedor (B2B) - Autenticación separada
Método	Endpoint	Descripción	Autenticación
POST	/supplier/login	Login de usuario proveedor	No
GET	/supplier/orders	Ver OC asignadas a mi empresa	Sí (Supplier)
POST	/supplier/orders/{id}/quote	Generar cotización (b2b_quotes)	Sí (Supplier)
POST	/supplier/orders/{id}/message	Enviar mensaje al comprador	Sí (Supplier)
GET	/supplier/orders/{id}/messages	Ver hilo de mensajes	Sí (Supplier)

📊 Módulo Fiscal y Reportes (/fiscal)

Método	Endpoint	Descripción	Autenticación
GET	/fiscal/books/purchases	Generar Libro de Compras (formato SENIAT)	Sí
GET	/fiscal/books/sales	Generar Libro de Ventas	Sí
GET	/fiscal/tax-configs	Obtener configuración de impuestos	Sí
PUT	/fiscal/tax-configs	Actualizar tasas impositivas	Sí
🧾 Módulo de Contabilidad (/accounting)
Método	Endpoint	Descripción	Autenticación
GET	/accounting/chart	Obtener plan de cuentas	Sí
POST	/accounting/chart	Crear cuenta contable	Sí
GET	/accounting/entries	Listar asientos contables	Sí
GET	/accounting/entries/{id}	Ver detalle de asiento	Sí

⚠️ Códigos de Error Comunes

Código	Mensaje	Descripción

400	Bad Request	Datos inválidos o faltantes
401	Unauthorized	Token inválido o no proporcionado
403	Forbidden	No tiene permisos para esta acción
404	Not Found	Recurso no encontrado
422	Unprocessable Entity	Error de validación de campos
500	Internal Server Error	Error en el servidor
