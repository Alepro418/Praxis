# ADR-002: Modelo de Licencia para Praxis ERP/CRM

**Estado:** Aceptado  
**Fecha:** 2026-07-28  
**Decisores:** Equipo de Arquitectura de Praxis  
**Contexto:** Definición del modelo de licenciamiento y comercialización del sistema.

---

## 1. Contexto y Planteamiento del Problema

Praxis ERP/CRM es un sistema diseñado específicamente para el mercado venezolano, con los siguientes requisitos no negociables:

1. **Cumplimiento Fiscal (SENIAT):** El sistema debe ser homologable ante el SENIAT para la emisión de facturas electrónicas, lo que implica que el código fuente debe estar bajo control del proveedor autorizado.
2. **Sostenibilidad Económica:** El proyecto requiere ingresos recurrentes para financiar el desarrollo continuo, soporte técnico y actualizaciones.
3. **Protección de la Propiedad Intelectual:** El sistema contiene lógica de negocio propietaria (cálculos fiscales, integraciones bancarias, flujos B2B) que debe ser protegida.
4. **Modelo de Negocio Flexible:** Necesitamos atender tanto a PYMES (que prefieren suscripciones mensuales) como a grandes empresas e instituciones (que requieren licencias perpetuas y despliegue on-premise).

---

## 2. Factores de Decisión (Drivers)

- **Control del Código:** Necesidad de mantener el control absoluto sobre el código fuente para garantizar la integridad fiscal y la seguridad.
- **Homologación SENIAT:** La Providencia SNAT/2024/000121 exige que los sistemas de facturación sean comercializados por proveedores autorizados y homologados. Esto es más sencillo con una licencia propietaria.
- **Monetización:** Capacidad de generar ingresos recurrentes (SaaS) y/o ventas de licencias.
- **Adopción en el Sector Público:** En Venezuela, las instituciones públicas valoran el software de origen nacional, pero suelen requerir contratos de soporte y garantías que una licencia propietaria facilita.
- **Competencia:** El mercado venezolano de ERPs es competitivo. Una licencia propietaria nos permite diferenciarnos por calidad y soporte, sin riesgo de que terceros comercialicen nuestro código.

---

## 3. Opciones Consideradas

| Opción | Descripción | Ventajas | Desventajas |
| :--- | :--- | :--- | :--- |
| **A. Open Source (GPL/AGPL)** | Código abierto, cualquiera puede usarlo, modificarlo y distribuirlo. | Alta adopción inicial. Transparencia total. Posibilidad de contribuciones externas. | Dificultad para monetizar directamente. Riesgo de competencia desleal (otros pueden vender el mismo sistema con mejor soporte). Complejidad para la homologación SENIAT (cualquiera podría modificar el código y romper el cumplimiento fiscal). |
| **B. Dual Licensing (Open Source Core + Enterprise)** | Núcleo abierto, módulos avanzados (ej. contabilidad, RH, B2B) con licencia propietaria. | Amplia adopción de la versión Community. Conversión a Enterprise para funcionalidades avanzadas. | Complejidad en la gestión de dos versiones. Riesgo de que la versión Community sea "suficiente" y no compren la Enterprise. Mantenimiento de dos ramas de código. |
| **C. Licencia Propietaria (SaaS + Licencia Perpetua)** ✅ (Elegido) | Código fuente cerrado. Modelo híbrido: Suscripción mensual (SaaS) + Licencia perpetua (On-Premise). | Control total del código. Flexibilidad comercial. Facilitación de la homologación SENIAT. Protección de la propiedad intelectual. Ingresos recurrentes (SaaS) y por venta de licencias. | Menor adopción inicial (barrera económica). Dependencia de un equipo de ventas y marketing. El cliente no tiene acceso al código fuente. |

---

## 4. Decisión Final

**Se adopta la Opción C: Licencia Propietaria con modelo de negocio híbrido (SaaS + Licencia Perpetua).**

### Estructura del Modelo de Negocio

| Modalidad | Descripción | Público Objetivo |
| :--- | :--- | :--- |
| **SaaS (Cloud)** | Suscripción mensual/anual. Incluye hosting, soporte y actualizaciones automáticas. | PYMES, startups, empresas que no quieren gestionar infraestructura. |
| **Licencia Perpetua (On-Premise)** | Pago único por licencia. Incluye 1 año de soporte y actualizaciones (renovable anual al 18-22% del costo de la licencia). | Grandes empresas, instituciones públicas, bancos, empresas con políticas de datos internas. |
| **Licencia Gobierno** | Licencia especial con precios preferenciales para entes públicos, incluyendo capacitación y soporte extendido. | Ministerios, gobernaciones, alcaldías, universidades públicas. |

---

## 5. Justificación (Racionalidad)

### ¿Por qué NO Open Source (GPL/AGPL)?
- El mercado venezolano ha demostrado que el software de código abierto tiene adopción, pero la monetización es compleja. Casos como **Odoo en Venezuela** (que es Open Source pero se comercializa con soporte local) demuestran que el éxito viene del soporte, no del código en sí.
- La homologación SENIAT es más sencilla si controlamos el código. Si liberamos el código, cualquier tercero podría modificarlo, distribuir una versión no homologada y poner en riesgo la imagen de Praxis.

### ¿Por qué NO Dual Licensing?
- Mantener dos versiones (Community y Enterprise) duplica el esfuerzo de desarrollo y pruebas. Para un equipo pequeño, es más eficiente tener una sola versión robusta y profesional.
- El mercado venezolano valora la "confianza" y el "soporte" por encima del "código abierto". Una licencia propietaria nos permite posicionarnos como el proveedor oficial y confiable.

### ¿Por qué Licencia Propietaria + Híbrida?
- **Control y Seguridad:** Podemos garantizar que el código cumple con los requisitos del SENIAT sin riesgo de modificaciones externas.
- **Flexibilidad Comercial:** El modelo SaaS genera ingresos recurrentes (estabilidad financiera). La licencia perpetua permite capturar grandes contratos (ingresos significativos upfront).
- **Protección de la Inversión:** El desarrollo de Praxis es una inversión significativa. Una licencia propietaria protege esa inversión y asegura que podamos seguir mejorando el producto.

---

## 6. Consecuencias de la Decisión

### Positivas (+)
- **Control total** sobre el roadmap y el código.
- **Homologación SENIAT** más ágil y controlada.
- **Ingresos recurrentes** vía SaaS, garantizando la sostenibilidad del proyecto.
- **Posicionamiento Premium:** Podemos ofrecer un producto de alta calidad con soporte dedicado.

### Negativas (-) / Mitigación
- **Menor adopción inicial:** El costo puede ser una barrera para microempresas. *Mitigación:* Ofreceremos planes para startups y promociones de lanzamiento.
- **Necesidad de equipo de ventas:** Debemos invertir en marketing y ventas. *Mitigación:* Alianzas con consultores y contadores que recomienden Praxis a sus clientes.
- **Responsabilidad exclusiva:** La homologación SENIAT y el soporte son 100% responsabilidad nuestra. *Mitigación:* Implementaremos un sistema de QA riguroso y un equipo de soporte dedicado.

---

## 7. Plan de Implementación de la Licencia

### 7.1 Protección Legal
- **Registro de la Marca "Praxis":** Ante el SAPI (Servicio Autónomo de Propiedad Intelectual) de Venezuela.
- **Registro del Software:** Como obra literaria ante el CENDA (Centro Nacional del Derecho de Autor).
- **Redacción del CLUF (Contrato de Licencia de Usuario Final):** Documento legal que detalla derechos, limitaciones y condiciones de uso.

### 7.2 Estrategia de Precios (Sugerida)

| Plan | Precio (USD) | Características |
| :--- | :--- | :--- |
| **Startup** | $29/mes | 1 usuario, Inventario + Ventas + Facturación Electrónica |
| **Business** | $99/mes | Hasta 10 usuarios, Compras + Contabilidad + B2B |
| **Enterprise** | $299/mes | Usuarios ilimitados, RH + BI + Soporte 24/7 |
| **On-Premise** | $2,500 (perpetua) | Licencia perpetua + 1 año de soporte. Renovable al 20% anual. |

*Nota: Los precios son orientativos y pueden ajustarse según el mercado.*

### 7.3 Estrategia de Distribución
- **Directa:** Venta a través de nuestro sitio web y equipo comercial.
- **Canales:** Alianzas con firmas de contabilidad, consultores y aceleradoras de negocios.
- **Instituciones Públicas:** Participación en licitaciones y contratos directos.

---

## 8. Aprobación

Esta decisión ha sido aprobada por el equipo de arquitectura y fundadores de Praxis. Se considera la base del modelo de negocio del proyecto.

---

**Referencias:**
- Providencia SNAT/2024/000121 (SENIAT): Requisitos para sistemas de facturación electrónica.
- Ley de Propiedad Intelectual de Venezuela (1993).
- Ley de Registro de Software y Soporte Lógico (CENDA).
- Caso de éxito: Odoo + 3MIT en Venezuela (homologación SENIAT).