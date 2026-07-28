# 📖 Glosario de Términos - Praxis ERP/CRM

Este glosario define los términos técnicos, fiscales y comerciales utilizados en el proyecto.

---

## Términos Técnicos

| Término | Definición |
| :--- | :--- |
| **API** | *Application Programming Interface.* Interfaz que permite la comunicación entre el frontend (React) y el backend (Laravel). |
| **JWT** | *JSON Web Token.* Estándar para transmitir información segura entre partes como un objeto JSON. Se usa para la autenticación. |
| **UUID** | *Universally Unique Identifier.* Identificador único de 128 bits (ej. `123e4567-e89b-12d3-a456-426614174000`). Se usa como clave primaria en lugar de autoincrementales. |
| **RBAC** | *Role-Based Access Control.* Sistema de control de acceso basado en roles. |
| **2FA** | *Two-Factor Authentication.* Autenticación de dos factores, que añade una capa extra de seguridad (ej. código de Google Authenticator). |
| **ORM** | *Object-Relational Mapping.* Técnica de programación para convertir datos entre sistemas de tipos incompatibles (Eloquent en Laravel). |
| **DTO** | *Data Transfer Object.* Objeto que transporta datos entre procesos, sin lógica de negocio. |
| **ERD** | *Entity-Relationship Diagram.* Diagrama que muestra las relaciones entre las tablas de la base de datos. |

---

## Términos Fiscales y Legales (Venezuela)

| Término | Definición |
| :--- | :--- |
| **RIF** | *Registro de Información Fiscal.* Número único que identifica a personas naturales o jurídicas ante el SENIAT. |
| **SENIAT** | *Servicio Nacional Integrado de Administración Aduanera y Tributaria.* Ente encargado de la recaudación de impuestos en Venezuela. |
| **IVA** | *Impuesto al Valor Agregado.* Impuesto indirecto que grava el consumo. En Venezuela, la tasa general es del 16%. |
| **ISLR** | *Impuesto sobre la Renta.* Impuesto directo que grava la renta de personas y empresas. |
| **Factura Electrónica** | Documento tributario emitido en formato digital (XML/PDF) que cumple con los requisitos legales del SENIAT, incluyendo número de control y QR. |
| **Libro de Compras** | Registro cronológico de todas las compras realizadas por la empresa. Se utiliza para calcular el IVA Crédito Fiscal. |
| **Libro de Ventas** | Registro cronológico de todas las ventas realizadas. Se utiliza para calcular el IVA Débito Fiscal. |
| **Retención** | Porcentaje del monto de una transacción que el comprador descuenta y entrega al SENIAT en nombre del vendedor (puede ser ISLR o IVA). |
| **Régimen Especial** | Categoría de contribuyentes con obligaciones fiscales particulares (ej. contribuyentes especiales). |

---

## Términos Comerciales y de Gestión

| Término | Definición |
| :--- | :--- |
| **ERP** | *Enterprise Resource Planning.* Sistema de planificación de recursos empresariales que integra todos los departamentos (finanzas, RRHH, inventario). |
| **CRM** | *Customer Relationship Management.* Sistema de gestión de relaciones con los clientes (ventas, marketing, soporte). |
| **OC** | Orden de Compra. Documento emitido por el comprador para solicitar productos a un proveedor. |
| **SKU** | *Stock Keeping Unit.* Código alfanumérico único que identifica un producto para su control de inventario. |
| **B2B** | *Business to Business.* Modelo de negocio donde las transacciones ocurren entre empresas (ej. nuestro portal de proveedores). |
| **KYC** | *Know Your Customer.* Proceso de identificación y verificación de la identidad de los clientes (obligatorio por la Ley de Legitimación de Capitales). |
| **Lead Time** | Tiempo que transcurre desde que se realiza un pedido hasta que se recibe la mercancía. |
| **Multitenencia** | Arquitectura de software donde una sola instancia del sistema sirve a múltiples empresas (inquilinos), manteniendo sus datos aislados. |