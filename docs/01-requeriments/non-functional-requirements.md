# ⚙️ Requisitos No Funcionales - Praxis ERP/CRM v2.0

**Versión:** 2.0  
**Fecha:** 2026-07-28  
**Estado:** Aprobado  
**Autor:** Equipo de Arquitectura Praxis

---

## 1. Introducción

Este documento describe los requisitos no funcionales del sistema Praxis ERP/CRM. Estos requisitos definen las características de calidad, rendimiento, seguridad y usabilidad que debe cumplir el sistema.

---

## 2. Rendimiento y Escalabilidad

| ID | Requisito | Métrica / Objetivo |
| :--- | :--- | :--- |
| **RNF-PER-001** | Tiempo de carga de páginas y listados | < 1.5 segundos en condiciones normales. |
| **RNF-PER-002** | Tiempo de generación de factura electrónica | < 3 segundos (incluyendo la generación de XML y QR). |
| **RNF-PER-003** | Tiempo de generación de reportes fiscales (Libros de Compras/Ventas) | < 10 segundos para un período mensual con hasta 10,000 registros. |
| **RNF-PER-004** | Concurrencia | Soporte para al menos 50 usuarios simultáneos por empresa. |
| **RNF-PER-005** | Escalabilidad horizontal | El sistema debe poder escalar agregando más instancias de aplicación (backend) y réplicas de base de datos. |
| **RNF-PER-006** | Caché | Uso de Redis para caché de consultas frecuentes (listados de productos, catálogos). |

---

## 3. Seguridad

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-SEC-001** | Autenticación | Uso de JWT (JSON Web Tokens) con expiración corta (8 horas). |
| **RNF-SEC-002** | 2FA | Autenticación de dos factores (Google Authenticator) para usuarios con permisos críticos (admin, financiero). |
| **RNF-SEC-003** | Cifrado en tránsito | Todas las comunicaciones deben realizarse mediante HTTPS (TLS 1.2 o superior). |
| **RNF-SEC-004** | Cifrado en reposo | Los campos sensibles (contraseñas, datos personales) deben almacenarse cifrados (AES-256) en la base de datos. |
| **RNF-SEC-005** | Prevención de ataques | Protección contra inyección SQL (ORM), XSS (escape automático) y CSRF (tokens). |
| **RNF-SEC-006** | Rate Limiting | Límite de 60 peticiones por minuto por IP en rutas de autenticación. |
| **RNF-SEC-007** | Auditoría | Registro de todas las acciones críticas en `audit_trail` (creación, modificación, eliminación, accesos). |
| **RNF-SEC-008** | Roles y permisos | Implementación de RBAC (Role-Based Access Control) con `spatie/laravel-permission`. |

---

## 4. Usabilidad y Experiencia de Usuario

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-UX-001** | Diseño | Interfaz moderna, minimalista y responsive (adaptable a dispositivos móviles, tablets y escritorio). |
| **RNF-UX-002** | Tiempo de carga | Carga inicial de la SPA < 3 segundos. |
| **RNF-UX-003** | Feedback | Feedback visual inmediato al usuario ante acciones (spinners, toasts, confirmaciones). |
| **RNF-UX-004** | Accesibilidad | Cumplimiento de estándares WCAG 2.1 AA (contraste, navegación por teclado, etiquetas ARIA). |
| **RNF-UX-005** | Navegación | Menú lateral colapsable con iconos y texto, navegación intuitiva. |
| **RNF-UX-006** | Internacionalización | Soporte para idioma español (castellano). |

---

## 5. Fiabilidad y Disponibilidad

| ID | Requisito | Métrica / Descripción |
| :--- | :--- | :--- |
| **RNF-REL-001** | Disponibilidad | El sistema debe tener una disponibilidad del 99.5% (tiempo de inactividad máximo de 3.6 horas al mes). |
| **RNF-REL-002** | Tolerancia a fallos | El sistema debe ser capaz de recuperarse automáticamente de fallos en servicios externos (ej. API de correo). |
| **RNF-REL-003** | Backups | Copias de seguridad diarias de la base de datos con retención de 7 días (rotación semanal). |
| **RNF-REL-004** | Logs | Registro de errores y excepciones en archivos de log rotativos (máximo 30 días). |

---

## 6. Mantenibilidad y Calidad del Código

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-MNT-001** | Arquitectura | Uso de arquitectura limpia (Clean Architecture) con separación de capas: Controladores, Servicios (casos de uso), Repositorios, DTOs. |
| **RNF-MNT-002** | Estándares de código | Cumplimiento de PSR-12 para PHP y ESLint + Prettier para TypeScript/React. |
| **RNF-MNT-003** | Documentación | Documentación del código con PHPDoc y JSDoc. Documentación de la API con OpenAPI/Swagger. |
| **RNF-MNT-004** | Pruebas | Cobertura mínima de pruebas del 70% (unitarias e integración). |
| **RNF-MNT-005** | Migraciones | Uso de migraciones para control de versiones de la base de datos. |

---

## 7. Compatibilidad e Integración

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-COM-001** | Navegadores | Compatible con las últimas versiones de: Chrome, Firefox, Edge, Safari. |
| **RNF-COM-002** | API | API RESTful con formato JSON, documentada con OpenAPI 3.0. |
| **RNF-COM-003** | Integración SENIAT | El sistema debe poder exportar archivos en los formatos exigidos por el SENIAT (XML, CSV, JSON). |
| **RNF-COM-004** | Integración BCV | El sistema debe consumir la tasa de cambio oficial del BCV (vía API o scraping) para operaciones en moneda extranjera. |

---

## 8. Despliegue e Infraestructura

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-DEP-001** | Contenerización | Uso de Docker y Docker Compose para el entorno de desarrollo y producción. |
| **RNF-DEP-002** | CI/CD | Pipeline de integración y despliegue continuo con GitHub Actions. |
| **RNF-DEP-003** | Base de Datos | PostgreSQL 16+ (soporte nativo para UUID y JSONB). |
| **RNF-DEP-004** | Colas y Caché | Redis para caché y colas de trabajos (Laravel Horizon). |
| **RNF-DEP-005** | Variables de Entorno | Todas las configuraciones sensibles (credenciales, claves API) mediante variables de entorno. |

---

## 9. Cumplimiento Legal y Normativo

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-LEG-001** | SENIAT | El sistema debe cumplir con los requisitos de la Providencia SNAT/2024/000121 para facturación electrónica. |
| **RNF-LEG-002** | Ley de Delitos Informáticos | Implementación de auditoría completa (`audit_trail`) con registro de IP, usuario y acciones. |
| **RNF-LEG-003** | Protección de Datos | Cumplimiento con la Ley de Protección de Datos Personales (LOPDP) en el manejo de datos de clientes y empleados. |
| **RNF-LEG-004** | Retención de datos | Los logs de auditoría deben conservarse por un mínimo de 5 años. |

---

## 10. Capacitación y Soporte

| ID | Requisito | Descripción |
| :--- | :--- | :--- |
| **RNF-SUP-001** | Manual de usuario | El sistema debe incluir un manual de usuario con capturas de pantalla y guías paso a paso. |
| **RNF-SUP-002** | Soporte | Canal de soporte técnico (correo o ticket) con tiempos de respuesta de máximo 24 horas hábiles. |
| **RNF-SUP-003** | Capacitación | Material de capacitación en video (tutoriales) para las funcionalidades principales. |