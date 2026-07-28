# DOCUMENTACIÓN PARA HOMOLOGACIÓN SENIAT
## Praxis ERP/CRM v2.0

**Versión:** 1.0 (Borrador)  
**Fecha:** 2026-07-28  
**Solicitante:** [Nombre de tu Empresa]  
**RIF:** [RIF de tu Empresa]  
**Contacto:** [correo@tuempresa.com]  

---

## 1. INTRODUCCIÓN

El presente documento recopila la información técnica y funcional requerida por el **Servicio Nacional Integrado de Administración Aduanera y Tributaria (SENIAT)** para la homologación de sistemas de facturación electrónica, conforme a lo establecido en la **Providencia SNAT/2024/000121** y sus modificatorias.

---

## 2. DATOS DEL SOLICITANTE

| Campo | Dato |
| :--- | :--- |
| **Razón Social** | [Nombre completo de tu empresa] |
| **RIF** | [RIF de tu empresa, ej. J-12345678-9] |
| **Dirección Fiscal** | [Dirección completa] |
| **Teléfono** | [Número de contacto] |
| **Correo Electrónico** | [Correo de contacto] |
| **Representante Legal** | [Nombre completo] |
| **Cédula del Representante** | [Cédula de identidad] |

---

## 3. DESCRIPCIÓN DEL SISTEMA

### 3.1. Identificación
- **Nombre del Sistema**: Praxis ERP/CRM
- **Versión**: 2.0
- **Proveedor**: [Nombre de tu empresa]
- **Fecha de desarrollo**: 2026

### 3.2. Descripción General
Praxis ERP/CRM es un sistema integral de gestión empresarial que incluye, entre otros módulos, **facturación electrónica** en cumplimiento con las disposiciones del SENIAT. El sistema permite:

- Generación de facturas electrónicas con todos los campos requeridos.
- Asignación automática de número de control.
- Generación de código QR.
- Generación de Libros de Compras y Ventas.
- Cálculo y registro de retenciones de ISLR e IVA.
- Registro de proveedores y clientes con su información fiscal.
- Emisión de notas de débito y crédito (en desarrollo para versión 2.1).

### 3.3. Arquitectura del Sistema

| Componente | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Backend** | Laravel 11 (PHP 8.2) | Lógica de negocio y API RESTful. |
| **Frontend** | React 18 + TypeScript | Interfaz de usuario (SPA). |
| **Base de Datos** | PostgreSQL 16 | Almacenamiento de datos. |
| **Infraestructura** | Servidores en la nube (AWS/Google Cloud) | Alojamiento y disponibilidad. |

---

## 4. REQUISITOS TÉCNICOS SENIAT

### 4.1. Generación de Facturas Electrónicas

El sistema genera facturas electrónicas con los siguientes campos obligatorios, según la normativa del SENIAT:

| Campo | Descripción | Cumple |
| :--- | :--- | :--- |
| **Número de Control** | Número único generado según algoritmo SENIAT. | ✅ Sí |
| **RIF del Emisor** | RIF de la empresa que emite la factura. | ✅ Sí |
| **RIF del Receptor** | RIF o Cédula del cliente. | ✅ Sí |
| **Razón Social del Receptor** | Nombre del cliente. | ✅ Sí |
| **Fecha de Emisión** | Fecha en que se genera la factura. | ✅ Sí |
| **Base Imponible** | Subtotal sin IVA. | ✅ Sí |
| **IVA** | Monto de IVA calculado (generalmente 16%). | ✅ Sí |
| **Total** | Total con IVA. | ✅ Sí |
| **Código QR** | Código QR con los datos de la factura. | ✅ Sí |
| **Tipo de Factura** | Crédito Fiscal, Consumo Final, Exportación. | ✅ Sí |

### 4.2. Libros de Compras y Ventas

El sistema permite generar los Libros de Compras y Ventas en formato **CSV/Excel** con la siguiente estructura:

| Columna | Descripción |
| :--- | :--- |
| **N°** | Número de registro. |
| **RIF del Proveedor/Cliente** | Identificación fiscal de la contraparte. |
| **Nombre del Proveedor/Cliente** | Razón social de la contraparte. |
| **N° de Factura** | Número de la factura (del emisor o receptor). |
| **N° de Control** | Número de control SENIAT. |
| **Fecha** | Fecha de la transacción. |
| **Base Imponible** | Subtotal sin IVA. |
| **IVA** | Monto de IVA. |
| **Total** | Total de la factura. |

### 4.3. Retenciones

El sistema permite configurar y calcular automáticamente:

- **Retención de ISLR**: Porcentaje configurable por proveedor (ej. 3%, 5%, 6%).
- **Retención de IVA**: Porcentaje configurable por proveedor (ej. 75%, 100%).

### 4.4. Estructura de Archivos XML

El sistema genera archivos XML para las facturas electrónicas con la estructura definida por el SENIAT.

**Ejemplo de estructura XML (resumida):**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<FacturaElectronica>
    <Encabezado>
        <NumeroControl>...</NumeroControl>
        <RIFEmisor>...</RIFEmisor>
        <RIFReceptor>...</RIFReceptor>
        <FechaEmision>...</FechaEmision>
        <BaseImponible>...</BaseImponible>
        <IVA>...</IVA>
        <Total>...</Total>
    </Encabezado>
    <Detalle>
        <Linea>
            <Descripcion>...</Descripcion>
            <Cantidad>...</Cantidad>
            <PrecioUnitario>...</PrecioUnitario>
            <Subtotal>...</Subtotal>
        </Linea>
    </Detalle>
</FacturaElectronica>

```

---

## 5. SEGURIDAD Y AUDITORÍA

## 5.1 Medidas de Seguridad 

- HTTPS: Todas las comunicaciones están cifradas con TLS 1.2+.
- Autenticación: Acceso mediante JWT con expiración corta (8 horas).
- 2FA: Autenticación de dos factores para usuarios con permisos críticos.
- Cifrado de Datos: Almacenamiento de datos sensibles cifrados (AES-256).

## 5.2 Auditoría 

- Registro de Acciones: Todas las acciones de creación, modificación y eliminación se registran en la tabla ``` audit_trail ```.
- Trazabilidad: Cada registro incluye: usuario, IP, fecha, hora, tabla afectada y datos anteriores/nuevos.
- Retención: Los logs de auditoría se conservan por un período de ``` 5 años ```.


## 6. PROCESAMIENTO DE HOMOLOGACIÓN 

## 6.1 Requisitos Previos 

1. Registro de la empresa ante el SENIAT.
2. Obtener el **Certificado de Registro de Proveedor de Servicios de Facturación Electrónica**.
3. Contar  con una cuenta de usuario en el portal de servicios de SENIAT.

## 6.2 Pasos para la Solicitud

1. **Completar el formulario de solicitud** Disponible en el portal del SENIAT.
2. **Adjuntar los documentos requeridos:** Copias del RIF de la empresa.
                                           Copia de cédula del representante legal.
                                           Descripción técnica del sistema (el presente documento).
                                           Certificado de pruebas del sistema.
3. **Entregar el sistema para evaluación** en las instalaciones del SENIAT con los requisitos a cumplir (si los hubiera).
4. **Recibir el informe vinculante** del SENIAT con los requisitos a cumplir (si los hubiera).
5. **Corregir las observaciones** (si es necesario) y solicitar la homolagación definitiva.
6. **Obtener la autorización** y el número de homologación.

## 7. PLAN DE CONTIGENCIA

El sistema incluye un plan de contingencia para garantizar la continuidad de la facturación electrónica: 

- **Modo ofline*: El sistema permite el registro de facturas sin conexión a internet, almacenándolas localmente y enviándolas al SENIAT cuando se restablezca la conectividad.
- **Respaldo de datos*: Copias de seguridad diarias de la base de datos.
- **Redundancia*: Los servidores cuentan con réplicas en zonas geográficas distintas para garantizar la disponibilidad.

## 8. CONTACTO PARA SOPORTE TÉCNICO

- Correo electrónico: seniat@tuempresa.com
- Telefono: [Número de contacto]
- Horario de atención: Lunes a viernes, 8:00 AM a 5:00 PM (Hora de Venezuela)

## 9. DECLARACIÓN DEL PROVEEDOR

El suscrito [Nombre del Representante Legal], en mi carácter de Representante Legal de Praxis Ecosystems, declaro que la información proporcionada en este documento es verídica y que el sistema Praxis ERP/CRM cumple con los regusitos técnicos y legales establecidos por el SENIAT para la facturación electrónica.

**Fecha** [Fecha]

**Firma del Representante Legal**: _______________