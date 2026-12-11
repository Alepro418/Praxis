# ADR-001: Selección del Stack Tecnológico Base (Backend y Frontend)

**Estado:** Aceptado  
**Fecha:** 2026-12-09  
**Decisores:** Equipo de Arquitectura de Praxis  
**Contexto:** Definición de la base tecnológica para el desarrollo del ERP/CRM Praxis v2.1.

---

## 1. Contexto y Planteamiento del Problema

Necesitamos construir un sistema ERP/CRM empresarial moderno que cumpla con los siguientes requisitos no negociables:

1. **Cumplimiento Fiscal y Legal:** Debe integrarse con los estándares del SENIAT (facturación digital vía Imprenta Digital homologada o Máquina Fiscal, Libros de Compras/Ventas, retenciones y archivos TXT) y cumplir con la Ley Especial contra los Delitos Informáticos (auditoría estricta e inmutable, trazabilidad de IPs y acciones de usuario).
2. **Experiencia de Usuario (UX) Superior y Resiliencia Offline:** Buscamos una interfaz minimalista, fluida, altamente interactiva y con continuidad operativa ante fallas de conectividad en puntos de venta.
3. **Arquitectura Escalable y Multisectorial:** El sistema debe permitir un crecimiento modular (Inventario, Ventas, B2B, Contabilidad, RRHH) y adaptarse dinámicamente a distintos sectores comerciales (`PHARMACY`, `BAKERY`, `AUTO_PARTS`, `GENERAL`), además de ofrecer un Portal de Proveedores con autenticación separada.
4. **Seguridad Robusta:** Requiere autenticación mediante **Laravel Sanctum con Access Tokens de corta duración (15-30 min) y Refresh Tokens rotativos / cookies `HttpOnly + SameSite=Strict`**, 2FA (doble factor) y un sistema granular de permisos (RBAC).

## 2. Factores de Decisión (Drivers)

- **Rendimiento y Escalabilidad:** Capacidad para manejar miles de transacciones (facturas, movimientos de stock) sin degradación significativa.
- **Velocidad de Desarrollo:** Entregar un MVP funcional en menos de 5 meses.
- **Ecosistema y Comunidad:** Disponibilidad de librerías (paquetes) para resolver problemas comunes (ej. manejo de roles, exportación de archivos fiscales, generación de PDF/XML).
- **Separación de Capas:** Necesidad de un backend puro (API REST) que sirva tanto al Frontend (SPA/PWA) como a futuros canales (App móvil, integraciones externas).
- **Cumplimiento Fiscal:** Facilidad para manejar cálculos financieros complejos, generación de archivos XML/CSV/TXT y manejo de colas (para procesos pesados como la generación masiva de reportes fiscales y sincronización offline).

## 3. Opciones Consideradas

| Opción | Backend | Frontend | Ventajas | Desventajas |
| :--- | :--- | :--- | :--- | :--- |
| **A (Tradicional Laravel)** | Laravel 11 | Blade (PHP) + Livewire | Velocidad de desarrollo muy alta. Fácil mantenimiento. Servidor monolítico sencillo. | Dificultad para lograr alta interactividad y operación Offline-First real. La lógica de frontend se mezcla con el backend. Portal de Proveedores separado sería complejo de gestionar sin duplicar vistas. |
| **B (SPA/PWA con Laravel + React)** ✅ (Elegido) | **Laravel 11 (API)** | **React 18 + TypeScript** | Interactividad máxima y soporte Offline-First (PWA + IndexedDB). Backend puro (API) que sirve al Frontend y a futuros canales. Ecosistema robusto para formularios complejos (React Hook Form) y estados globales (Zustand). | Curva de aprendizaje mayor. Necesidad de gestionar tokens opacos con Sanctum, Refresh Tokens y CORS. Doble infraestructura (Node + PHP). |
| **C (Node.js Full Stack)** | Node.js (NestJS) | React | Lenguaje unificado (JavaScript/TypeScript). NestJS tiene una arquitectura similar a Angular, muy robusta. | El ecosistema de ORM para cálculos financieros (como TypeORM o Prisma) es menos maduro que Eloquent para consultas complejas (ej. agrupación de libros de ventas por mes). |
| **D (Symfony + Vue)** | Symfony (PHP) | Vue.js | Symfony es extremadamente robusto y usado en grandes corporativos. | Mayor verbosidad en el código. Curva de aprendizaje más pronunciada que Laravel. Menor cantidad de paquetes listos para el contexto fiscal venezolano. |

---

## 4. Decisión Final

**Seleccionamos la Opción B: Laravel 11 (API REST) + React 18 (TypeScript) con arquitectura Offline-First.**

- **Frontend (React 18 + PWA):** Incorpora una **arquitectura Offline-First (PWA + IndexedDB con `Dexie.js`)** para garantizar la continuidad operativa de caja y ventas ante fallas de internet o energía, sincronizando de forma idempotente al recuperar conexión.
- **Base de Datos (PostgreSQL 16):** Aprovecha **columnas `JSONB` con índices GIN** (`sector_schema` y `custom_attributes`) para soportar múltiples sectores comerciales (`PHARMACY`, `BAKERY`, `AUTO_PARTS`, `GENERAL`) desde un mismo núcleo multi-tenant, además de manejo nativo de `UUID` y Row-Level Security (RLS).

## 5. Justificación (Racionalidad)

### ¿Por qué Laravel sobre otros frameworks PHP (Symfony) o Node.js?
- **El ORM Eloquent** es ideal para la generación de reportes fiscales. Puede manejar subconsultas complejas, `JOIN` de múltiples tablas (Ventas, Detalles, Productos, Clientes) y agregaciones con una sintaxis expresiva y segura.
- **Sistema de Colas (Horizon/Redis):** Laravel tiene un sistema de colas nativo excepcional. Esto es **crítico** porque la generación de Libros de Compras/Ventas, archivos TXT de retenciones y la fiscalización asíncrona ante Imprentas Digitales deben ejecutarse en *background* para no bloquear la interfaz de usuario.
- **Eventos y Listeners:** Nos permite desacoplar la lógica. Por ejemplo, al "Fiscalizar una Factura" (Evento), se disparan Listeners para: (1) Generar el Asiento Contable, (2) Descontar el Stock, (3) Almacenar XML/QR y (4) Notificar al Cliente por correo.
- **Laravel Sanctum (Tokens Opacos y Sesiones Seguras):** Proporciona un sistema de autenticación API robusto basado en **tokens opacos almacenados en base de datos y sesiones seguras** (no JWT sin estado, lo que permite revocación inmediata), implementado con **Access Tokens de corta duración (15-30 min) y Refresh Tokens rotativos / cookies `HttpOnly + SameSite=Strict`** para aislar dos dominios lógicos: `User` (interno) y `SupplierPortalUser` (proveedor externo).

### ¿Por qué React sobre Blade/Livewire o Vue?
- **Arquitectura Offline-First (PWA + IndexedDB con `Dexie.js`):** React 18 permite integrar Service Workers y almacenamiento local transaccional mediante `Dexie.js`, asegurando que los puntos de venta (POS) sigan facturando en local con `client_uuid` ante cortes de red y sincronicen sin duplicados al reconectarse.
- **Experiencia "Aesthetic":** React permite construir una **Single Page Application (SPA)** con transiciones suaves y formularios dinámicos impulsados por el `sector_schema` de cada empresa.
- **Portal de Proveedores (B2B):** React facilita la reutilización de componentes. Podemos compartir el sistema de diseño (Tailwind CSS + Radix UI) entre el ERP principal y el portal de proveedores sin duplicar código.
- **TypeScript:** Garantiza un tipado estricto alineado con los DTOs (Data Transfer Objects) del backend, previniendo errores en cálculos bimoneda, alícuotas de IVA e IGTF.

## 6. Consecuencias de la Decisión

### Positivas (+)
- **Continuidad Operativa:** Las ventas no se detienen ante interrupciones de internet gracias a `Dexie.js` y la cola de contingencia fiscal.
- **Flexibilidad Multisectorial:** PostgreSQL 16 con `JSONB` e índices GIN permite adaptar el ERP a farmacias, panaderías o repuestos sin fragmentar el esquema relacional ni crear bases de datos separadas.
- **Seguridad y Revocación Inmediata:** El uso de Laravel Sanctum con tokens opacos de corta vida y Refresh Tokens rotativos elimina los riesgos asociados a tokens JWT de larga duración imposibles de invalidar sin listas negras.

### Negativas (-) / Mitigación
- **Complejidad Inicial:** Configurar Docker con PHP, Node, PostgreSQL y Redis es más complejo que un solo servidor Apache. *Mitigación:* Usaremos `docker-compose` con un entorno preconfigurado para que todos los desarrolladores tengan el mismo setup en un comando.
- **Manejo de Autenticación y Sincronización:** Requiere coordinar la rotación de Refresh Tokens en cookies `HttpOnly + SameSite=Strict` y la resolución idempotente en IndexedDB. *Mitigación:* Implementaremos interceptores centralizados en el cliente HTTP y pruebas automatizadas de idempotencia.
- **Costo de Servidor:** Node.js para compilar assets y PHP/PostgreSQL/Redis requieren más memoria que un hosting compartido. *Mitigación:* Optaremos por un VPS dedicado con contenedores optimizados desde el inicio.

---

## 7. Aprobación

Esta decisión ha sido aprobada por el equipo de arquitectura y se considera la base del proyecto. Cualquier cambio en este stack requerirá un nuevo ADR y justificación de alto nivel.

---

**Referencias:**
- Documentación de Laravel 11 y Sanctum: https://laravel.com/docs/11.x/sanctum
- Documentación de React 18: https://react.dev/
- Documentación de Dexie.js (IndexedDB): https://dexie.org/
- Documentación de PostgreSQL 16 (JSONB & GIN Indexes): https://www.postgresql.org/docs/16/datatype-json.html[cite: 5]