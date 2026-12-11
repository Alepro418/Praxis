# ADR-002: Modelo de Licencia para Praxis ERP/CRM

**Estado:** Aceptado  
**Fecha:** 2026-12-09  
**Decisores:** Equipo de Arquitectura de Praxis  
**Contexto:** Definición del modelo de licenciamiento y comercialización del sistema v2.1.

---

## 1. Contexto y Planteamiento del Problema

Praxis ERP/CRM es un sistema diseñado específicamente para el mercado venezolano, con los siguientes requisitos no negociables:

1. **Cumplimiento Fiscal (SENIAT):** El sistema debe cumplir estrictamente con la normativa tributaria venezolana vigente para la emisión de documentos fiscales digitales y libros contables, lo que exige mantener la integridad y control del código fuente.
2. **Sostenibilidad Económica:** El proyecto requiere ingresos recurrentes para financiar el desarrollo continuo, soporte técnico y actualizaciones ante cambios regulatorios.
3. **Protección de la Propiedad Intelectual:** El sistema contiene lógica de negocio propietaria (motor fiscal bimoneda, cálculo de IGTF/retenciones, puente B2B, arquitectura multisectorial) que debe ser protegida legalmente.
4. **Modelo de Negocio Flexible:** Necesitamos atender tanto a comercios y PYMES multisectoriales (que prefieren suscripciones mensuales SaaS) como a grandes empresas e instituciones (que requieren licencias perpetuas y despliegue on-premise).

---

## 2. Factores de Decisión (Drivers)

- **Control del Código:** Necesidad de mantener el control absoluto sobre el código fuente para garantizar la integridad fiscal, el cumplimiento de auditoría inmutable y la seguridad.
- **Cumplimiento Normativo SENIAT:** Las **Providencias Administrativas SNAT/2024/000102** (integración con Imprentas Digitales autorizadas para emisión de facturas y documentos fiscales por medios digitales) y **SNAT/2011/0071** (normas generales de emisión de facturas y otros documentos) exigen controles rigurosos sobre la inmutabilidad y trazabilidad de los documentos emitidos, lo cual se garantiza bajo un modelo de licencia propietaria controlada.
- **Monetización y Efecto Red:** Capacidad de generar ingresos recurrentes (SaaS) y ventas de licencias, incentivando simultáneamente la conexión entre distribuidores y comercios mediante el ecosistema B2B.
- **Adopción en el Sector Público y Corporativo:** En Venezuela, las instituciones y grandes empresas valoran el software de desarrollo nacional con respaldo contractual, soporte local y garantías formales.
- **Competencia:** El mercado venezolano de ERPs es competitivo. Una licencia propietaria permite diferenciarnos por calidad técnica, experiencia de usuario y actualización fiscal oportuna.

---

## 3. Opciones Consideradas

| Opción | Descripción | Ventajas | Desventajas |
| :--- | :--- | :--- | :--- |
| **A. Open Source (GPL/AGPL)** | Código abierto; cualquiera puede usarlo, modificarlo y distribuirlo. | Alta adopción inicial. Transparencia total. Posibilidad de contribuciones externas. | Dificultad para monetizar directamente. Riesgo de competencia desleal y bifurcaciones no conformes con las Providencias SNAT/2024/000102 y SNAT/2011/0071 (alteración de controles fiscales). |
| **B. Dual Licensing (Open Source Core + Enterprise)** | Núcleo abierto, módulos avanzados (contabilidad, RH, B2B) con licencia propietaria. | Amplia adopción de la versión Community. Conversión a Enterprise para funcionalidades avanzadas. | Complejidad en el mantenimiento de dos ramas de código. Riesgo de que la versión abierta comprometa la integridad fiscal del núcleo. |
| **C. Licencia Propietaria (SaaS + Licencia Perpetua)** ✅ (Elegido) | Código fuente cerrado. Modelo híbrido: Suscripción mensual/anual (SaaS) + Licencia perpetua (On-Premise). | Control total del código y cumplimiento fiscal garantizado. Flexibilidad comercial. Protección integral de la propiedad intelectual. Ingresos recurrentes (SaaS) y contratos corporativos. | Mayor barrera de entrada inicial en microempresas. Requiere inversión comercial y soporte dedicado. |

---

## 4. Decisión Final

**Se adopta la Opción C: Licencia Propietaria con modelo de negocio híbrido (SaaS + Licencia Perpetua).**

### Estructura del Modelo de Negocio

| Modalidad | Descripción | Público Objetivo |
| :--- | :--- | :--- |
| **SaaS (Cloud)** | Suscripción mensual/anual. Incluye hosting, copias de seguridad con retención fría, soporte y actualizaciones fiscales automáticas. | Comercios multisectoriales (farmacias, panaderías, repuestos), PYMES y startups. |
| **Licencia Perpetua (On-Premise)** | Pago único por licencia. Incluye 1 año de soporte y actualizaciones (renovable anual al 18-22% del costo de la licencia). | Grandes empresas, cadenas comerciales, instituciones públicas y corporaciones con políticas de alojamiento propio. |
| **Licencia Gobierno** | Licencia especial con precios preferenciales para entes públicos, incluyendo capacitación y soporte extendido. | Ministerios, gobernaciones, alcaldías, universidades públicas. |

---

## 5. Justificación (Racionalidad)

### ¿Por qué NO Open Source (GPL/AGPL)?
- En el entorno tributario venezolano, liberar el código fuente expone el sistema a modificaciones no autorizadas que pueden vulnerar la integridad de los registros fiscales exigidos por el SENIAT, poniendo en riesgo la reputación técnica de Praxis.
- La monetización directa en el mercado local depende del respaldo, actualización normativa constante (como cambios en alícuotas, IGTF o formatos TXT) y soporte especializado.

### ¿Por qué NO Dual Licensing?
- Mantener dos ediciones (Community y Enterprise) duplica el esfuerzo de ingeniería, QA y soporte. Para un equipo ágil, es más eficiente mantener una única base de código robusta, segura y auditada.

### ¿Por qué Licencia Propietaria + Híbrida?
- **Integridad Fiscal:** Garantiza que las reglas de inmutabilidad (`audit_trail` *append-only*, notas de crédito/débito referenciadas e integración con Imprentas Digitales) permanezcan intactas.
- **Flexibilidad Comercial:** El esquema SaaS asegura flujo de caja recurrente, mientras que la modalidad On-Premise habilita cierres con clientes corporativos de mayor envergadura.
- **Protección de la Inversión:** Resguarda la propiedad intelectual desarrollada por el equipo de Praxis.

---

## 6. Consecuencias de la Decisión

### Positivas (+)
- **Control total** sobre el roadmap, seguridad y cumplimiento tributario.
- **Integración fiscal confiable** alineada con las Providencias SNAT/2024/000102 y SNAT/2011/0071.
- **Ingresos recurrentes** vía SaaS que garantizan la evolución continua del producto.
- **Posicionamiento Premium:** Oferta integral con soporte técnico especializado y actualizaciones incluidas.

### Negativas (-) / Mitigación
- **Menor adopción inicial por costo:** Puede representar una barrera para microcomercios. *Mitigación:* Planes escalonados de entrada y acceso gratuito al Portal B2B para proveedores.
- **Responsabilidad integral de soporte y cumplimiento:** El cliente depende de nosotros para actualizaciones ante nuevas providencias del SENIAT. *Mitigación:* Arquitectura modular con tablas de configuración fiscal (`tax_configs`, `sector_schema`) y pipeline CI/CD automatizado.

---

## 7. Plan de Implementación de la Licencia

### 7.1 Protección Legal
- **Registro de la Marca "Praxis" y Registro del Software:** Tanto el registro de la marca comercial "Praxis" como el registro del software (soporte lógico) se tramitan ante el **SAPI (Servicio Autónomo de la Propiedad Intelectual)** de Venezuela, gestionando el depósito de la obra de software a través de su **Dirección Nacional de Derecho de Autor**.
- **Redacción del CLUF (Contrato de Licencia de Usuario Final):** Documento legal que detalla derechos de uso, restricciones de ingeniería inversa, acuerdos de nivel de servicio (SLA) y responsabilidad fiscal.

### 7.2 Estrategia de Precios (Sugerida)

| Plan | Precio (USD) | Características |
| :--- | :--- | :--- |
| **Startup** | $29/mes | 1 usuario, Inventario + Ventas POS Offline + Facturación Digital |
| **Business** | $99/mes | Hasta 10 usuarios, Compras + Contabilidad + Puente B2B |
| **Enterprise** | $299/mes | Usuarios ilimitados, RRHH + BI + Soporte Prioritario 24/7 |
| **On-Premise** | $2,500 (perpetua) | Licencia perpetua + 1 año de soporte. Renovable al 20% anual. |

*Nota sobre Efecto Red B2B: El **Portal B2B para Proveedores** (`supplier_portal_users`) cuenta con acceso **gratuito / freemium** para distribuidores y fabricantes invitados por empresas clientes de Praxis, con el objetivo de eliminar fricciones de adopción, acelerar el efecto red entre compradores y proveedores, y fomentar su posterior conversión a cuentas ERP completas.*

### 7.3 Estrategia de Distribución
- **Directa:** Venta consultiva a través de nuestro sitio web y equipo comercial.
- **Canales:** Alianzas con firmas de contabilidad, asesores tributarios y cámaras de comercio regionales.
- **Crecimiento Orgánico (B2B):** Captación de proveedores mediante invitaciones gratuitas desde las órdenes de compra emitidas por clientes activos.

---

## 8. Aprobación

Esta decisión ha sido aprobada por el equipo de arquitectura y fundadores de Praxis. Se considera la base del modelo de negocio del proyecto.

---

**Referencias:**
- Providencia Administrativa **SNAT/2024/000102** (SENIAT): Normas sobre la emisión de facturas y otros documentos fiscales por medios digitales (Imprentas Digitales autorizadas).
- Providencia Administrativa **SNAT/2011/0071** (SENIAT): Normas generales de emisión de facturas y otros documentos.
- Ley sobre el Derecho de Autor de Venezuela y normativa del **SAPI (Servicio Autónomo de la Propiedad Intelectual)** – Dirección Nacional de Derecho de Autor.[cite: 6]