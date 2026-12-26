# Registro de supuestos - Praxis ERP/CRM v2.2

**Fecha:** 2026-12-26

| ID | Supuesto | Por qué | Impacto si es incorrecto | Documento afectado |
| :--- | :--- | :--- | :--- | :--- |
| A-001 | El documento funcional del repositorio es el correcto, aunque no tiene el texto corrupto descrito. | Es UTF-8 válido. | Habría otra copia dañada sin revisar. | functional-requirements |
| A-002 | `actor_type` y `sender_type` son los del diccionario de datos. La arquitectura escribe `supplier_user` en minúsculas y se toma como `SUPPLIER_USER`. | Es la única definición de esquema. | Habría que cambiar contrato y requisitos. | contrato, functional-requirements |
| A-003 | Se adopta OpenAPI 3.1; el contrato no declaraba versión. | Recomendación de la tarea. | Ajustar RNF-COM-002 y el contrato. | contrato, non-functional-requirements |
| A-004 | Los endpoints sin RF explícito se respaldan con RF `[NUEVO]` que describen solo lo que el contrato ya expone. | Lo pide la tarea. | Retirar RF o endpoint. | functional-requirements |
| A-005 | Las alícuotas 16, 8 y 15 existen y se documentan en el contrato. | Coinciden diccionario, plan de seguridad y glosario. | Cambiar enumeración. | contrato, functional-requirements |
| A-006 | Se conserva el Art. 60 de la Constitución. La tarea decía que trata de participación política, pero trata de vida privada e informática. | Texto del artículo consultado. | Ajustar RNF-LEG-003. | non-functional-requirements |
| A-007 | `GET /company` y `sector-schema` respaldan RF-COMP-005. | Están implícitos en el onboarding. | Faltaría un RF. | traceability-matrix |
| A-008 | Las notificaciones por correo son trabajos internos (`NO_EXPUESTO`). | No hay endpoint y son envíos del sistema. | Pasarían a PARCIAL o FALTANTE. | traceability-matrix |
| A-009 | Asientos automáticos, validaciones y registro de auditoría no necesitan endpoint propio. | Son efectos de otras operaciones. | Pasarían a FALTANTE. | traceability-matrix |
| A-010 | La cita del Art. 44 del Código de Comercio (conservación por 10 años) se deja como está; no pude cotejar su texto venezolano. | No apareció en las búsquedas. | Corregir RNF-LEG-004. | non-functional-requirements |
