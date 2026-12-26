# ⚙️ Requisitos No Funcionales - Praxis ERP/CRM v2.2

**Versión:** 2.2  
**Fecha:** 2026-12-26  
**Estado:** Borrador pendiente de aprobación (base: 2.1 aprobada)  
**Autor:** Equipo de Arquitectura Praxis

---

## Changelog 2.2

| ID | Cambio | Ref. |
| :--- | :--- | :--- |
| RNF-LEG-001 | Número corregido a SNAT/2011/00071 y aviso de derogación por SNAT/2026/00093. | OQ-001 |
| RNF-LEG-003 | Se separa qué protege cada artículo. El 60 se conserva porque trata de vida privada e informática. | A-006 |
| RNF-COM-002 | OpenAPI 3.1. | A-003 |
| RNF-SEC-001 | `Secure` obligatorio en producción, igual que el contrato. | OQ-005 |
| RNF-SEC-006 | Añadido el límite general de 1000/min. | OQ-006 |
| RNF-PER-004, REL-001, REL-003, MNT-004 | Huecos marcados. | OQ-040 a OQ-043 |
| `[NUEVO]` RNF-PER-007, SEC-010, SEC-011, REL-006 a 009, COM-005, COM-006 | Secciones para los huecos no funcionales. | OQ-044 a OQ-052 |

---

## 1. Introducción

Este documento describe los requisitos no funcionales del sistema Praxis ERP/CRM. Estos requisitos definen las características de calidad, rendimiento, seguridad, resiliencia offline y cumplimiento normativo que debe cumplir el sistema.

---

## 2. Rendimiento y Escalabilidad

| ID | Requisito | Métrica / Objetivo |
| :--- | :--- | :--- |
| **RNF-PER-001** | Tiempo de carga de páginas y listados | < 1.5 segundos en condiciones normales. |
| **RNF-PER-002** | Tiempo de generación de factura electrónica | < 3 segundos en modo online (incluyendo invocación a Imprenta Digital / Agente Fiscal y almacenamiento de XML/QR) y < 300 ms en registro local POS Offline. |
| **RNF-PER-003** | Tiempo de generación de reportes fiscales (Libros de Compras/Ventas y TXT) | < 10 segundos para un período mensual con hasta 10,000 registros. |
| **RNF-PER-004** | Concurrencia | Soporte para al menos 50 usuarios simultáneos por empresa. ⚠️ Ver OQ-040. |
| **RNF-PER-005** | Escalabilidad horizontal | El sistema debe poder escalar agregando más instancias de aplicación (backend) y réplicas de lectura de base de datos. |
| **RNF-PER-006** | Caché | Uso de Redis para caché de consultas frecuentes (listados de productos, catálogos y tasa BCV vigente). |

---

> ⚠️ OPEN_QUESTION (OQ-040): ningún RF respalda la meta de 50 usuarios simultáneos. ¿Se añade un RF o se retira la métrica?

## 3. Seguridad

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-SEC-001** | Autenticación | Uso de **Laravel Sanctum** con Access Tokens de expiración corta (15 a 30 minutos) y Refresh Tokens rotativos (o cookies `HttpOnly + Secure + SameSite=Strict` para aplicaciones web SPA; `Secure` es obligatorio en producción). |
| **RNF-SEC-002** | 2FA | Autenticación de dos factores (Google Authenticator) obligatoria para usuarios con permisos críticos (admin, financiero, fiscal). |
| **RNF-SEC-003** | Cifrado en tránsito | Todas las comunicaciones deben realizarse mediante HTTPS (TLS 1.2 o superior). |
| **RNF-SEC-004** | Cifrado en reposo y Blind Indexing | Hashing unidireccional fuerte con **Argon2id/Bcrypt** para contraseñas; cifrado simétrico **AES-256** para secretos recuperables (`two_factor_secret`) y datos personales sensibles; e implementación de **Blind Indexing (`HMAC-SHA256`)** en `email_hash` y `ci_rif_hash` para permitir búsquedas indexadas exactas sin exponer texto plano. |
| **RNF-SEC-005** | Prevención de ataques | Protección contra inyección SQL (consultas parametrizadas / ORM), XSS (escape automático y CSP) y CSRF (tokens / cookies `SameSite=Strict`). |
| **RNF-SEC-006** | Rate Limiting | Límite de 60 peticiones por minuto por IP en rutas de autenticación y endpoints públicos de sincronización, y de 1000 por minuto en general, según el [contrato de API](../04-api-contracts/api-endpoints.md) (`429 RATE_LIMITED`). |
| **RNF-SEC-007** | Auditoría | Registro de todas las acciones críticas en `audit_trail` (creación, modificación, fiscalización, eliminación lógica, accesos). |
| **RNF-SEC-008** | Roles y permisos | Implementación de RBAC (Role-Based Access Control) aislado por `company_id` con `spatie/laravel-permission` y Row-Level Security (RLS) en PostgreSQL 16+. |
| **RNF-SEC-009** | Inmutabilidad de Auditoría (*Append-Only*) | La tabla `audit_trail` debe ser estrictamente inmutable a nivel de motor de base de datos mediante revocación de privilegios `UPDATE` y `DELETE` (`REVOKE UPDATE, DELETE ON audit_trail`) al rol de la aplicación, admitiendo únicamente operaciones `INSERT` y `SELECT`. |

---

## 4. Usabilidad y Experiencia de Usuario

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-UX-001** | Diseño | Interfaz moderna, minimalista y responsive (adaptable a dispositivos móviles, tablets, terminales POS y escritorio). |
| **RNF-UX-002** | Tiempo de carga | Carga inicial de la SPA < 3 segundos. |
| **RNF-UX-003** | Feedback | Feedback visual inmediato al usuario ante acciones (spinners, toasts, indicadores de estado de sincronización online/offline). |
| **RNF-UX-004** | Accesibilidad | Cumplimiento de estándares WCAG 2.1 AA (contraste, navegación por teclado, etiquetas ARIA). |
| **RNF-UX-005** | Navegación | Menú lateral colapsable con iconos y texto, navegación intuitiva. |
| **RNF-UX-006** | Internacionalización | Soporte para idioma español (castellano) y formato numérico/monetario venezolano (`VES` y divisas de referencia). |

---

## 5. Fiabilidad, Disponibilidad y Resiliencia Offline

| ID | Requisito | Métrica / Descripción |
| :--- | :--- | :--- |
| **RNF-REL-001** | Disponibilidad | El sistema cloud debe tener una disponibilidad del 99.5% (tiempo de inactividad máximo de 3.6 horas al mes). ⚠️ Ver OQ-041. |
| **RNF-REL-002** | Tolerancia a fallos | El sistema debe ser capaz de recuperarse automáticamente de fallos en servicios externos (Imprenta Digital, API BCV, correo) mediante colas con reintentos exponenciales. |
| **RNF-REL-003** | Backups y Retención Fría | Copias de seguridad diarias automatizadas de la base de datos con verificación de integridad, combinadas con almacenamiento frío inmutable (*WORM / Object Lock*) durante **10 años** para documentos fiscales, XML/PDF firmados y registros de auditoría. ⚠️ Ver OQ-042. |
| **RNF-REL-004** | Logs | Registro de errores y excepciones técnicas en archivos de log rotativos (máximo 30 días). |
| **RNF-REL-005** | Resiliencia Offline (PWA) | El módulo POS debe implementarse como Progressive Web App (PWA) con Service Workers y almacenamiento local en **IndexedDB (`Dexie.js`)**, garantizando operación continua de ventas ante cortes de internet o energía y sincronización idempotente basada en `client_uuid` sin duplicidad de registros al restablecerse la conectividad. |

---

## 6. Mantenibilidad y Calidad del Código

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-MNT-001** | Arquitectura | Uso de arquitectura limpia (Clean Architecture) con separación de capas: Controladores, Servicios (casos de uso), Repositorios, DTOs y Adaptadores Fiscales. |
| **RNF-MNT-002** | Estándares de código | Cumplimiento de PSR-12 para PHP y ESLint + Prettier para TypeScript/React. |
| **RNF-MNT-003** | Documentación | Documentación del código con PHPDoc y JSDoc. Documentación de la API con OpenAPI/Swagger. |
| **RNF-MNT-004** | Pruebas | Cobertura mínima de pruebas del 70% (unitarias e integración, incluyendo pruebas de idempotencia offline y cálculos fiscales). ⚠️ Ver OQ-043. |
| **RNF-MNT-005** | Migraciones | Uso de migraciones versionadas para el control evolutivo del esquema en PostgreSQL. |

---

## 7. Compatibilidad e Integración

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-COM-001** | Navegadores | Compatible con las últimas versiones de: Chrome, Firefox, Edge, Safari (con soporte completo de IndexedDB y Service Workers). |
| **RNF-COM-002** | API | API RESTful con formato JSON, documentada con OpenAPI 3.1 (JSON Schema 2020-12). |
| **RNF-COM-003** | Integración SENIAT y Dispositivos Fiscales | El sistema debe integrarse vía API REST con Imprentas Digitales homologadas y vía agente local con Máquinas Fiscales autorizadas, además de exportar archivos oficiales en formatos XML, CSV y TXT. |
| **RNF-COM-004** | Integración BCV | El sistema debe sincronizar periódicamente la tasa de cambio oficial del BCV (`USD` y `EUR`) para operaciones bimoneda. |

---

## 8. Despliegue e Infraestructura

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-DEP-001** | Contenerización | Uso de Docker y Docker Compose para el entorno de desarrollo y producción. |
| **RNF-DEP-002** | CI/CD | Pipeline de integración y despliegue continuo con GitHub Actions. |
| **RNF-DEP-003** | Base de Datos | PostgreSQL 16+ (soporte nativo para UUID, JSONB con índices GIN y Row-Level Security). |
| **RNF-DEP-004** | Colas y Caché | Redis para caché y colas de trabajos asíncronos (Laravel Horizon) para sincronización y fiscalización en segundo plano. |
| **RNF-DEP-005** | Variables de Entorno | Todas las configuraciones sensibles (credenciales, claves API, llaves maestras AES-256 y HMAC) gestionadas mediante variables de entorno seguras. |

---

## 9. Cumplimiento Legal y Normativo

> [!WARNING]
> ⚠️ OPEN_QUESTION (OQ-001): la [Providencia SNAT/2026/00093](https://assets.kpmg.com/content/dam/kpmgsites/ve/pdf/2026/11/Nuevas%20normas%20para%20la%20emisi%C3%B3n%20de%20facturas%20y%20otros%20documentos%20fiscales.pdf.coredownload.inline.pdf) (Gaceta Oficial 43.484, 21/10/2026) deroga SNAT/2011/00071 y SNAT/2024/000102. Entra en vigencia 180 días continuos después de publicada (hacia el 19/04/2027). Fuente consultada: resumen de KPMG; falta revisar el texto en Gaceta.

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-LEG-001** | SENIAT | El sistema debe cumplir con los requisitos de las **Providencias Administrativas SNAT/2024/000102** (emisión de facturas y documentos fiscales por medios digitales / Imprenta Digital), **SNAT/2011/00071** (normas generales de emisión de facturas y otros documentos) y **SNAT/2025/000054** (designación de agentes de retención de IVA y declaración quincenal TXT). ⚠️ Ver OQ-001. |
| **RNF-LEG-002** | Ley Especial contra los Delitos Informáticos | Implementación de trazabilidad completa e inmutable (`audit_trail`) con registro de actor, IP, huella temporal y acciones realizadas. |
| **RNF-LEG-003** | Protección de Datos y Habeas Data | Cumplimiento del **Artículo 28** (acceso a la información y datos propios; Habeas Data) y del **Artículo 60** (honor, vida privada, intimidad y límites al uso de la informática) de la **Constitución de la República Bolivariana de Venezuela**, y la jurisprudencia aplicable del TSJ mediante cifrado de datos personales, registro de consentimiento (`privacy_accepted_at`) y anonimización bajo solicitud, respetando la excepción legal de conservación e inmutabilidad tributaria establecida en el Código Orgánico Tributario (COT). |
| **RNF-LEG-004** | Retención de datos fiscales y auditoría | Los registros de auditoría (`audit_trail`), libros contables/fiscales y comprobantes electrónicos deben conservarse de forma íntegra y accesible por un mínimo de **10 años**, en cumplimiento del **Artículo 44 del Código de Comercio de Venezuela** y el **Código Orgánico Tributario (COT)** respecto al término máximo de prescripción tributaria. |

---

## 10. Capacitación y Soporte

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-SUP-001** | Manual de usuario | El sistema debe incluir un manual de usuario con capturas de pantalla y guías paso a paso por rol y sector. |
| **RNF-SUP-002** | Soporte | Canal de soporte técnico (correo o ticket) con tiempos de respuesta de máximo 24 horas hábiles. |
| **RNF-SUP-003** | Capacitación | Material de capacitación en video (tutoriales) para las funcionalidades principales y contingencia offline. |

---

## 11. Operación y aspectos pendientes `[NUEVO]`

Estas entradas reservan el requisito. Lo que no tiene respaldo en los documentos queda como pregunta abierta.

| ID | Requisito | Definido hoy | Pendiente |
| :--- | :--- | :--- | :--- |
| **RNF-REL-006** `[NUEVO]` | Monitoreo y alertas | Solo la disponibilidad de RNF-REL-001. | ⚠️ OPEN_QUESTION (OQ-044): métricas, dashboards, SLO y alertas. |
| **RNF-REL-007** `[NUEVO]` | Logging y correlación | El contrato define `X-Request-ID` (opcional) para logs y `audit_trail`, y devuelve `request_id` en errores. | ⚠️ OPEN_QUESTION (OQ-045): formato JSON estructurado y generación del ID si el cliente no lo envía. |
| **RNF-SEC-010** `[NUEVO]` | Rotación de secretos | Se gestionan por variables de entorno (RNF-DEP-005). | ⚠️ OPEN_QUESTION (OQ-046): periodicidad y procedimiento para HMAC, AES-256 y credenciales de Imprenta Digital. |
| **RNF-SEC-011** `[NUEVO]` | Escaneo de dependencias | CI/CD con GitHub Actions (RNF-DEP-002). | ⚠️ OPEN_QUESTION (OQ-047): herramienta y umbral que bloquea la integración. |
| **RNF-COM-005** `[NUEVO]` | Versionado de la API | Prefijo `/api/v1`. | ⚠️ OPEN_QUESTION (OQ-048): política de versiones y deprecación. |
| **RNF-PER-007** `[NUEVO]` | Pruebas de carga | Objetivos de RNF-PER-001 a 004. | ⚠️ OPEN_QUESTION (OQ-049): escenarios y criterios de aceptación. |
| **RNF-REL-008** `[NUEVO]` | Incidentes y runbooks | Sin definición. | ⚠️ OPEN_QUESTION (OQ-050): severidades, responsables y runbooks. |
| **RNF-COM-006** `[NUEVO]` | Zona horaria | El contrato usa ISO 8601 con `Z` (UTC) para fechas y hora. | ⚠️ OPEN_QUESTION (OQ-051): ¿`issue_date` y los períodos fiscales usan la hora de Venezuela? |
| **RNF-REL-009** `[NUEVO]` | Convivencia de retenciones | Son datos distintos: los logs técnicos de errores rotan a 30 días (RNF-REL-004); documentos fiscales, XML/PDF y `audit_trail` se conservan 10 años (RNF-REL-003, RNF-LEG-004). Ningún dato de la segunda categoría puede existir solo en los logs. | ⚠️ OPEN_QUESTION (OQ-052): ¿algún log (acceso, webhooks) sirve de evidencia fiscal y necesita 10 años? |

