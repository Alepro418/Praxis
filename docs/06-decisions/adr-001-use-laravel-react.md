# ADR-001: Selección del Stack Tecnológico Base (Backend y Frontend)

**Estado:** Aceptado
**Fecha:** 2026-07-22
**Decisores:** Equipo de Arquitectura de Praxis
**Contexto:** Definición de la base tecnológica para el desarrollo del ERP/CRM Praxis v2.0.

---

## 1. Contexto y Planteamiento del Problema

Necesitamos construir un sistema ERP/CRM empresarial moderno que cumpla con los siguientes requisitos no negociables:

1. **Cumplimiento Fiscal y Legal:** Debe integrarse con los estándares del SENIAT (facturación electrónica, Libros de Compras/Ventas, retenciones) y cumplir con la Ley de Delitos Informáticos (auditoría estricta, trazabilidad de IPs y acciones de usuario).
2. **Experiencia de Usuario (UX) Superior:** Buscamos una interfaz de tipo "Apple/Instagram": minimalista, fluida, altamente interactiva y con un diseño estético moderno (sin recargamientos visuales).
3. **Arquitectura Escalable:** El sistema debe permitir un crecimiento modular (módulos de Inventario, Ventas, B2B, RRHH). A futuro, planeamos añadir un Portal de Proveedores con autenticación separada, así como integración con APIs bancarias.
4. **Seguridad Robusta:** Requiere autenticación JWT, 2FA (doble factor) y un sistema granular de permisos (RBAC).

## 2. Factores de Decisión (Drivers)

- **Rendimiento y Escalabilidad:** Capacidad para manejar miles de transacciones (facturas, movimientos de stock) sin degradación significativa.
- **Velocidad de Desarrollo:** Entregar un MVP funcional en menos de 5 meses.
- **Ecosistema y Comunidad:** Disponibilidad de librerías (paquetes) para resolver problemas comunes (ej. manejo de roles, exportación de archivos fiscales, generación de PDF/XML).
- **Separación de Capas:** Necesidad de un backend puro (API REST) que sirva tanto al Frontend (SPA) como a futuros canales (App móvil, integraciones externas).
- **Cumplimiento Fiscal:** Facilidad para manejar cálculos financieros complejos, generación de archivos XML/CSV y manejo de colas (para procesos pesados como la generación masiva de reportes fiscales).

## 3. Opciones Consideradas

| Opción | Backend | Frontend | Ventajas | Desventajas |
| :--- | :--- | :--- | :--- | :--- |
| **A (Tradicional Laravel)** | Laravel 11 | Blade (PHP) + Livewire | Velocidad de desarrollo muy alta. Fácil mantenimiento. Servidor monolítico sencillo. | Dificultad para lograr alta interactividad (UX "Apple"). La lógica de frontend se mezcla con el backend. Portal de Proveedores separado sería muy complejo de gestionar sin duplicar vistas. |
| **B (SPA con Laravel + React)** ✅ (Elegido) | **Laravel 11 (API)** | **React 18 + TypeScript** | Interactividad máxima. UX moderna y fluida. Backend puro (API) que sirve al Frontend y a futuros canales. Ecosistema robusto para manejar formularios complejos (React Hook Form) y estados globales (Zustand). | Curva de aprendizaje mayor. Necesidad de manejar autenticación por JWT y CORS. Doble infraestructura (Node + PHP). |
| **C (Node.js Full Stack)** | Node.js (NestJS) | React | Lenguaje unificado (JavaScript/TypeScript). NestJS tiene una arquitectura similar a Angular, muy robusta. | El ecosistema de ORM para cálculos financieros (como TypeORM o Prisma) es menos maduro que Eloquent para consultas complejas (ej. agrupación de libros de ventas por mes). La comunidad de Laravel tiene más soluciones listas para facturación electrónica. |
| **D (Symfony + Vue)** | Symfony (PHP) | Vue.js | Symfony es extremadamente robusto y usado en grandes corporativos. | Mayor verbosidad en el código. Curva de aprendizaje más pronunciada que Laravel. Menor cantidad de paquetes listos para el contexto fiscal venezolano. |

---

## 4. Decisión Final

**Seleccionamos la Opción B: Laravel 11 (API REST) + React 18 (TypeScript).**

**Base de Datos:** Se complementa con **PostgreSQL 16** para soportar campos JSONB (necesarios para datos fiscales variables y logs de auditoría) y manejo nativo de UUID.

## 5. Justificación (Racionalidad)

### ¿Por qué Laravel sobre otros frameworks PHP (Symfony) o Node.js?
- **El ORM Eloquent** es ideal para la generación de reportes fiscales. Puede manejar subconsultas complejas, `JOIN` de múltiples tablas (Ventas, Detalles, Productos, Clientes) y agregaciones con una sintaxis expresiva y segura.
- **Sistema de Colas (Horizon/Redis):** Laravel tiene un sistema de colas nativo excepcional. Esto es **crítico** porque la generación de Libros de Compras/Ventas en grandes volúmenes, y la creación de XML firmados para el SENIAT, deben ejecutarse en *background* para no bloquear la interfaz de usuario.
- **Eventos y Listeners:** Nos permite desacoplar la lógica. Por ejemplo, al "Crear una Factura" (Evento), se disparan Listeners para: (1) Generar el Asiento Contable, (2) Descontar el Stock, (3) Generar el XML y (4) Notificar al Cliente por correo. 
- **Laravel Sanctum:** Proporciona un sistema de autenticación API robusto con tokens JWT, que necesitaremos para manejar dos tipos de usuarios en diferentes dominios lógicos: `User` (interno) y `SupplierUser` (proveedor externo).

### ¿Por qué React sobre Blade/Livewire o Vue?
- **Experiencia "Aesthetic":** React permite construir una **Single Page Application (SPA)** con transiciones suaves y un estado manejado en memoria. Esto es esencial para lograr el diseño "Instagram/Apple" donde los componentes (modales, tablas en tiempo real, búsquedas instantáneas) se sienten como aplicaciones nativas.
- **Portal de Proveedores (B2B):** React facilita la reutilización de componentes. Vamos a tener dos interfaces visuales (la del comprador y la del proveedor). Con React, podemos compartir el sistema de diseño (Tailwind + Radix UI) entre ambos portales sin duplicar código.
- **TypeScript:** La decisión de usar TypeScript no es negociable porque garantiza un tipado estricto. Dado que trabajaremos con DTOs (Data Transfer Objects) en el backend, tener tipos equivalentes en el frontend previene errores catastróficos en cálculos de precios y porcentajes de IVA.

## 6. Consecuencias de la Decisión

### Positivas (+)
- **Modularidad:** Podremos escalar el backend y el frontend por separado. El equipo de backend puede enfocarse en la lógica fiscal (PHP), mientras el frontend se enfoca en la experiencia (React).
- **Rendimiento en UI:** La carga de listados (ej. 1000 productos) y la paginación serán mucho más rápidas, ya que el navegador no recarga toda la página al cambiar de sección.
- **Preparado para el futuro:** Si queremos lanzar una App Móvil (React Native) en el futuro, podemos reutilizar las mismas rutas de API.

### Negativas (-) / Mitigación
- **Complejidad Inicial:** Configurar Docker con PHP, Node, PostgreSQL y Redis es más complejo que un solo servidor Apache. *Mitigación:* Usaremos `docker-compose` con un entorno preconfigurado para que todos los desarrolladores tengan el mismo setup en 1 comando.
- **Manejo de Autenticación:** Al ser SPA, debemos manejar el almacenamiento del JWT en `HttpOnly cookies` (para evitar XSS) o en memoria local con breve expiración. *Mitigación:* Implementaremos Laravel Sanctum con cookies seguras.
- **Costo de Servidor:** Node.js para compilar assets y PHP para el backend requiere más RAM que un hosting compartido. *Mitigación:* Optaremos por un VPS (Linode/DigitalOcean) desde el inicio, que es el estándar para ERPs empresariales.

---

## 7. Aprobación

Esta decisión ha sido aprobada por el equipo de arquitectura y se considera la base inmutable del proyecto. Cualquier cambio en este stack requerirá un nuevo ADR y justificación de alto nivel.

---

**Referencias:**
- Documentación de Laravel 11: https://laravel.com/docs/11.x
- Documentación de React: https://react.dev/
- Guía de Arquitectura Limpia en Laravel: https://docs.laravel.com/architecture