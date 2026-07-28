# 🔒 Plan de Seguridad y Cumplimiento Legal - Praxis ERP/CRM

**Versión:** 1.0  
**Fecha:** 2026-07-22  
**Aplicable a:** Venezuela (Ley de Delitos Informáticos, SENIAT, LOPDP)

---

## 1. Marco Legal Aplicable

| Ley / Normativa | Descripción | Impacto en Praxis |
| :--- | :--- | :--- |
| **Ley Especial contra los Delitos Informáticos (2001)** | Tipifica delitos como acceso indebido, sabotaje, daño a sistemas. | Obliga a implementar auditoría de accesos, registro de IPs y acciones de usuarios. |
| **Ley de Protección de Datos Personales (LOPDP)** | Regula el tratamiento de datos personales. | Requiere consentimiento explícito para almacenar datos (clientes, empleados). |
| **Providencia SENIAT (Facturación Electrónica)** | Establece requisitos técnicos para facturas electrónicas. | El sistema debe generar XML, QR y número de control único. |
| **Ley de Sistema de Pagos (BCV)** | Regula sistemas de pago electrónico. | (Aplicable solo si se implementa el módulo de billeteras/pagos automáticos). |

---

## 2. Seguridad de la Información

### 2.1 Autenticación y Control de Acceso
- **Método:** JWT (JSON Web Tokens) con expiración corta (8 horas).
- **2FA:** Autenticación de dos factores (Google Authenticator) para usuarios con permisos administrativos o financieros.
- **RBAC (Control de Acceso Basado en Roles):** Uso de `spatie/laravel-permission` con roles (`Admin`, `Gerente`, `Almacenista`, `Vendedor`, `Proveedor`). Cada rol tiene permisos granulares (crear, leer, actualizar, eliminar por módulo).

### 2.2 Cifrado de Datos
- **En tránsito:** HTTPS obligatorio (TLS 1.2+).
- **En reposo:** Los campos sensibles (`password`, `two_factor_secret`, datos personales como cédula y correo) se almacenan cifrados con **AES-256** (usando el `encrypt()` helper de Laravel).

### 2.3 Protección contra Ataques Comunes
- **Inyección SQL:** Prevenida por el ORM Eloquent y el uso de *prepared statements*.
- **XSS (Cross-Site Scripting):** Escape automático en las vistas Blade y sanitización de salidas JSON en la API.
- **CSRF:** Tokens CSRF en formularios web y verificación en rutas POST de la API (aunque usando JWT, se recomienda el uso de cabeceras `X-CSRF-TOKEN` para endpoints críticos).
- **Rate Limiting:** Límite de 60 peticiones por minuto por IP en rutas de autenticación y 1000 en rutas generales.

---

## 3. Auditoría y Trazabilidad (Cumplimiento Delitos Informáticos)

Para cumplir con el artículo que exige registro de accesos y acciones, implementamos la tabla **`audit_trail`** con los siguientes campos obligatorios:

- `user_id`: Usuario que ejecutó la acción (o NULL si fue el sistema).
- `ip_address`: Dirección IP del usuario.
- `user_agent`: Navegador y sistema operativo.
- `action`: Tipo de operación (`CREATE`, `UPDATE`, `DELETE`, `LOGIN`, `EXPORT`).
- `table_name`: Tabla de la base de datos afectada.
- `record_id`: Identificador del registro modificado.
- `old_data` y `new_data`: Diferencias en formato JSON.

**Política de Retención:** Los logs de auditoría se conservarán por un período mínimo de **5 años**, según lo estipulado en la legislación mercantil venezolana.

### 3.1 Eventos Auditados
- Inicios de sesión (exitosos y fallidos).
- Creación, modificación o eliminación de:
  - Productos.
  - Facturas (ventas y compras).
  - Órdenes de compra.
  - Usuarios y proveedores.
  - Ajustes de stock.
- Cambios de contraseña.
- Exportación de datos fiscales (Libros de Compras/Ventas).

---

## 4. Cumplimiento Fiscal (SENIAT)

### 4.1 Facturación Electrónica
- **Campos obligatorios en `sales_invoices`:** Número de control, RIF del cliente, base imponible, IVA desglosado, total, código QR.
- **Generación de XML:** El sistema genera un archivo XML firmado con la estructura exigida por el SENIAT, almacenando la ruta en `xml_file`.
- **Código QR:** Generado dinámicamente con los datos de la factura para su verificación.

### 4.2 Libros de Compras y Ventas
- El módulo **Fiscal** permite exportar los libros mensuales en formato CSV/Excel con la estructura que exige el SENIAT para la declaración de IVA.
- **Periodicidad:** Los reportes se generan mensualmente y se almacenan en la tabla `fiscal_reports`.

### 4.3 Retenciones
- Configuración de retenciones de ISLR e IVA por proveedor (campos `withholding_islr_rate` y `withholding_iva_rate`).
- Cálculo automático al registrar la factura de compra y registro en el asiento contable.

---

## 5. Política de Privacidad y Consentimiento

- **Aviso de Privacidad:** Se mostrará un aviso al registrar clientes y empleados, informando sobre el uso de sus datos.
- **Consentimiento:** Almacenaremos la fecha de aceptación del consentimiento en las tablas `customers` y `employees` (campo `privacy_accepted_at` - a añadir).
- **Derecho al Olvido:** Procedimiento para anonimizar datos personales cuando un cliente o empleado lo solicite, manteniendo solo los registros fiscales necesarios (facturas) sin asociación directa al nombre.

---

## 6. Recomendaciones para el Despliegue en Producción

- **Variables de Entorno:** Mantener la `APP_KEY` segura y rotarla periódicamente.
- **Seguridad del Servidor:** Configurar firewall (UFW/iptables) permitiendo solo puertos 80/443.
- **Backups:** Realizar copias de seguridad cifradas de la base de datos diariamente.
- **Monitoreo:** Implementar herramientas de monitoreo (Laravel Pulse o Sentry) para detectar accesos anómalos.