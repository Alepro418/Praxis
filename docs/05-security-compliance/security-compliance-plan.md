# 🔒 Plan de Seguridad y Cumplimiento Legal - Praxis ERP/CRM

**Versión:** 1.1  
**Fecha:** 2026-12-08  
**Aplicable a:** Venezuela (Constitución de la República Bolivariana de Venezuela , Código de Comercio, Código Orgánico Tributario, Providencias SENIAT)

---

## 1. Marco Legal Aplicable

| Ley / Normativa | Descripción | Impacto en Praxis |
| :--- | :--- | :--- |
| **Constitución de la República Bolivariana de Venezuela** | **Artículo 28**: Consagra el derecho de acceso a la información y el **Habeas Data** (actualización, rectificación o destrucción de datos), **Artículo 60**: Garantiza el derecho a la privacidad y a la intimidad. | Obliga a implementar mecanismos para que los titulares ejerzan sus derechos sobre sus datos personales, con las excepciones legales aplicables. |
| **Jurisprudencia del TSJ en materia de Habeas Data** | La Sala Constitucional (Sentencia Nº 759 del 21-05-2025) estableció el Habeas Data como el mecanismo idóneo para exigir la supresión, rectificación o confidencialidad de datos en registros públicos o privados, fundamentándose en los artículos 28 y 60 de la CRBV. | El sistema debe permitir la localización y actualización de datos personales, así como su anonimización cuando sea legalmente procedente. |
| **Código de Comercio (Artículo 44)** | Establece la obligación de conservar los libros y sus comprobantes (facturas, correspondencia) durante **diez (10) años** a partir del último asiento. | La retención de logs de auditoría y registros fiscales se extiende a **10 años**, no 5. |
| **Código Orgánico Tributario (COT)** | Regula las obligaciones formales y los plazos de conservación de documentos fiscales. Prohíbe la alteración o destrucción de registros tributarios históricos (RIF, razón social, montos) mientras esté vigente la obligación tributaria. | Los datos vinculados a facturas y documentos fiscales emitidos **no pueden ser anonimizados ni eliminados** dentro del plazo legal de conservación. |
| **Ley Especial contra los Delitos Informáticos (2001)** | Tipifica delitos como acceso indebido, sabotaje y daño a sistemas. | Obliga a implementar auditoría de accesos, registro de IPs y acciones de usuarios. |
| **Providencia Administrativa SNAT/2024/000102** | 	Regula la utilización de medios digitales para la emisión de facturas y documentos fiscales (Gaceta Oficial N° 43.032 del 19-12-2024). | El sistema debe integrarse con imprentas digitales autorizadas para obtener el número de control, la firma electrónica y el código QR. |
| **Providencia Administrativa SNAT/2011/0071** | Establece los requisitos y especificaciones técnicas para la emisión de facturas y otros documentos fiscales. | Define los campos obligatorios y los formatos de los documentos fiscales digitales. |
| **Providencia Administrativa SNAT/2025/000054** | Regula el régimen de retenciones de IVA e ISLR y las declaraciones quincenales de los Contribuyentes Especiales. | El sistema debe generar los archivos TXT oficiales para las declaraciones de retenciones. |

---

## 2. Seguridad de la Información

### 2.1 Autenticación y Control de Acceso
- **Esquema de Autenticación**: Se implementará **Laravel Sanctum** con **Access Tokens de corta duración (15 - 30 minutos)** y **Refresh Tokens Rotativos** con detección de reutilización. Alternativamente, se podrán usar cookies `HttpOnly` + `SameSite=Strict` para la SPA, eliminando la exposición de tokens en el almacenamiento del navegador.
- **2FA:** Autenticación de dos factores (TOTP, ej. Google Authenticator) obligatoria para usuarios con permisos administrativos o financieros 
- **RBAC (Control de Acceso Basado en Roles):** Uso de `spatie/laravel-permision` con roles (`Admin, Gerente, Almacenista, Vendedor, Proveedor`). Cada rol tiene persmisos granulares (Crear, leer, actulalizar, eliminar por módulo).

## 2.2 Cifrado, Hashing y Búsquedas Seguras 
- **En tránsito**: HTTPS obligatorio (TLS 1.3).
- **Contraseña y códigos de recuperación**: Se almacenan mediante **hashing unidireccional** utilizando **Argon2id** o **Bcrypt** (a través de `Hash::make()` de Laravel). **Nunca** se cifran con AES-256, ya que no requieren ser recuperables en texto plano.
- **Secretos recuperables**: Campos como `two_factor_secret` y llaves de API se almacenan cifrados con AES-256 usando el helper encrypt() de Laravel.
- **Datos personales buscables** (email, ci, rif): Si se decide cifrar el dato original, se implementará **Blind Indexing** en columnas indexadas adicionales. Esto permite ejecutar consultas SQL (`WHERE`) eficientes sin necesidad de descifrar los datos en cada búsqueda, manteniendo la confidencialidad. 

### 2.3 Protección contra Ataques Comunes
- **Inyección SQL:** Prevenida por el ORM Eloquent y el uso de *prepared statements*.
- **XSS (Cross-Site Scripting):** El frontend es una **SPA en React 18 + TypeScript**. La sanitización se realiza en el cliente (ej. usando `DOMPurify` o las defensas integradas de React al evitar `dangerouslySetInnerHTML`). En el backend, se aplica **validación estricta y sanitización de entradas** en los `FormRequest` de Laravel antes de persistir o devolver datos en la API.
- **CSRF:** En el esquema de SPA con cookies, se utilizará la protección CSRF de Laravel con el token en el header `X-XSRF-TOKEN`. Para los endpoints que usen tokens Bearer, se aplicará validación de origen y `SameSite=Strict` en las cookies de refresco.
- **Rate Limiting:** Límite de 60 peticiones por minuto por IP en rutas de autenticación y 1000 en rutas generales.

---

## 3. Auditoría y Trazabilidad (Cumplimiento Delitos Informáticos)

Para cumplir con la legislación, se implementa la tabla `audit_trail` con los siguientes campos obligatorios:

- `user_id`: Usuario que ejecutó la acción (o NULL si fue el sistema).
- `ip_address`: Dirección IP del usuario.
- `user_agent`: Navegador y sistema operativo.
- `action`: Tipo de operación (`CREATE`, `UPDATE`, `DELETE`, `LOGIN`, `EXPORT`)
- `table_name`: Tabla de la base de datos afectada.
- `record_id`: Identificador del registro modificado.
- `old_data` y `new_data`: Diferencias en formato JSON.

**Naturaleza Inmutable**: La tabla `audit_trail` es **estrictamente inmutable (append-only)**. A nivel de base de datos, se configurarán permisos que **prohíben las operaciones** `UPDATE` y `DELETE` para todos los usuarios (incluidos el de la aplicación). Solo se permiten la inserción (`INSERT`) de nuevos registros.

**Política de Retención**: Los logs de auditoría y los registros fiscales se conservarán por un período de **diez (10) años**, conforme y las disposiciones del Código Orgánico Tributario (COT).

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

### 4.1 Facturación Digital e Integración con Imprenta Autorizada

Praxis **No genera ni asigna Números de Control fiscal por cuenta propia**. El flujo es el siguiente:

1. Praxis genera el correlativo interno de **factura** y los datos de la operacion.

2. Se integra via API con una **Imprenta Digital autorizada por el SENIAT** (o mediante un agente local con máquinas fiscales homologadas).

3. La imprenta digital asigna el **Número de Control oficial**, aplica la **firma electrónica** y devuelve el **código QR**.

4. Praxis almacena de forma **inmutable** el número de control, la firma y el QR recibidos, vinculados a la factura.

**Desglose obligatorio en cada factura**:

- **Monto Exento**
- **Base Imponible**
- **IVA (16% general / 8% reducida / 15% adicional suntuaria)**
- **IGTF (3% para pagos en divisas)**


### 4.2 Libros de Compras y Ventas
- El módulo **Fiscal** permite exportar los libros mensuales en formato CSV/Excel con la estructura que exige el SENIAT para la declaración de IVA.
- **Periodicidad:** Los reportes se generan mensualmente y se almacenan en la tabla `fiscal_reports`.

### 4.3 Retenciones de IVA e ISLR

- Configuración de retenciones por proveedor (campos `withholding_islr_rate` y `withholding_iva_rate`).

- Cálculo automático al registrar la factura de compra.

- **Comprobantes de Retención**: Se generan con **numeración correlativa estricta** bajo el formato AAAAMM00000001.

- **Archivos TXT para el SENIAT**: El sistema exporta los archivos TXT oficiales requeridos por el portal del SENIAT para las **declaraciones quincenales de Contribuyentes Especiales**, siguiendo la especificación técnica vigente del organismo.

---

## 5. Privacidad, Habeas Data y Consentimiento

- **Base Constitucional**: El tratamiento de datos personales se rige por los artículos 28 y 60 de la Constitución de la República Bolivariana de Venezuela y la jurisprudencia del TSJ sobre Habeas Data.

- **Aviso de Privacidad**: Se mostrará un aviso al registrar clientes y empleados, informando sobre el uso de sus datos.

- **Consentimiento**: Se almacenará la fecha de aceptación en las tablas customers y employees (campo privacy_accepted_at).

- **Derecho al Olvido (Habeas Data)**: Los titulares podrán solicitar la actualización, rectificación o destrucción de sus datos personales.

- **Excepción Legal Fundamental**: La anonimización o eliminación de datos personales NO aplica sobre facturas o documentos fiscales ya emitidos. El Código Orgánico Tributario (COT) prohíbe alterar o borrar registros tributarios históricos, incluyendo el RIF, la razón social y los montos. Por tanto, los datos vinculados a obligaciones fiscales se conservarán íntegramente por el plazo legal de 10 años, aun cuando el titular ejerza su derecho al olvido sobre otros datos.
---

## 6. Recomendaciones para el Despliegue en Producción

- **Variables de Entorno**: Mantener la `APP_KEY` segura y rotarla periódicamente.

- **Seguridad del Servidor**: Configurar firewall (UFW/iptables) permitiendo solo puertos 80/443.

- **Backups**: Realizar copias de seguridad cifradas de la base de datos diariamente.

- **Monitoreo**: Implementar herramientas de monitoreo (Laravel Pulse o Sentry) para detectar accesos anómalos.