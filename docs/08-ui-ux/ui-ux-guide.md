# 🎨 Guía de Estilo UI/UX - Praxis ERP/CRM

**Versión:** 2.1  
**Fecha:** 2026-12-11  
**Inspiración:** Apple (claridad, limpieza) + Instagram (calidez, interacción) + Linear (herramientas modernas) + Stripe (formularios y datos financieros)

---

## 1. Principios Fundamentales de UX (Experiencia de Usuario)

Estos principios son **inviolables**. Toda decisión de diseño debe alinearse con ellos:

| Principio | Descripción | Ejemplo práctico |
| :--- | :--- | :--- |
| **Claridad ante todo** | El usuario debe entender qué hacer sin leer manuales. | Los botones primarios deben ser azules y estar en lugares predecibles. |
| **Jerarquía Visual** | Lo más importante debe ser lo más grande y visible. | Los totales de factura deben estar en negrita y con un tamaño mayor que los detalles de la tabla. |
| **Consistencia** | Lo que funciona en un lado, funciona en todos. | El botón "Guardar" siempre es azul (`Primary`) y está en la esquina inferior derecha de todos los modales. |
| **Feedback Inmediato** | El sistema responde a cada acción del usuario. | Mostrar un spinner en el botón al hacer clic, o un toast de confirmación al guardar. |
| **Tolerancia al error** | Permitir deshacer acciones o confirmar antes de ejecutar acciones irreversibles. | Siempre preguntar "¿Estás seguro?" antes de eliminar un producto o emitir una Nota de Crédito fiscal. |
| **Accesibilidad** | El sistema debe ser usable por personas con discapacidades. | Contraste de color AA+ (ej. `#1D4ED8` sobre fondo blanco), navegación por teclado (TAB), y etiquetas `aria-label` en íconos. |

> 🧾 **Lenguaje fiscal:** una factura emitida es un documento fiscal **inmutable**. Nunca se "anula" ni se "elimina" desde la interfaz; la corrección se realiza **emitiendo una Nota de Crédito fiscal** (o una Nota de Débito) vinculada a la factura original, en coherencia con la normativa SENIAT. Todo texto de la UI debe respetar esta terminología.

---

## 2. Identidad Visual (La "Marca")

### Paleta de Colores Oficial

| Rol | Color (Hex) | Token de Tailwind | Uso |
| :--- | :--- | :--- | :--- |
| **Primario (Acción)** | `#2563EB` | `primary-600` | Botones principales, enlaces, checkboxes, foco de inputs. |
| **Primario (Hover)** | `#1D4ED8` | `primary-700` | Al pasar el mouse sobre botones/enlaces. |
| **Éxito** | `#059669` | `success-600` | Confirmaciones, estados "Pagado", "Activo". |
| **Advertencia** | `#D97706` | `warning-600` | Stock bajo, fechas de vencimiento próximas, modo offline. |
| **Peligro** | `#DC2626` | `danger-600` | Eliminar, Nota de Crédito fiscal, errores críticos, stock agotado, contingencia fiscal. |
| **Fondo de Página** | `#F8FAFC` | `slate-50` | Fondo general de la aplicación. |
| **Fondo de Tarjetas** | `#FFFFFF` | `white` | Tarjetas, modales, popovers. |
| **Texto Principal** | `#0F172A` | `slate-900` | Títulos y textos de alta jerarquía. |
| **Texto Secundario** | `#475569` | `slate-600` | Descripciones, fechas, placeholders. |
| **Texto Deshabilitado** | `#94A3B8` | `slate-400` | Inputs o botones desactivados. |
| **Bordes/Divisores** | `#E2E8F0` | `slate-200` | Separadores en tablas, bordes de inputs. |

### Tipografía

- **Fuente Principal:** `Inter` (importada desde Google Fonts).
- **Jerarquía de Tamaños:**

| Elemento | Tamaño | Peso | Color | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| **H1 (Título de página)** | `text-3xl` (30px) | `font-bold` | `slate-900` | "Panel de Control" |
| **H2 (Título de sección)** | `text-2xl` (24px) | `font-semibold` | `slate-900` | "Productos Recientes" |
| **H3 (Subtítulo)** | `text-xl` (20px) | `font-semibold` | `slate-900` | "Detalles de la factura" |
| **Cuerpo (texto normal)** | `text-base` (16px) | `font-normal` | `slate-700` | Contenido de párrafos, celdas. |
| **Etiqueta (Label)** | `text-sm` (14px) | `font-medium` | `slate-600` | Títulos de campos de formulario. |
| **Metadato** | `text-xs` (12px) | `font-normal` | `slate-400` | Fechas, "ID: #123". |

### 2.1. Tipografía Numérica (Regla Obligatoria)

En un ERP las cifras se comparan visualmente en columnas; por eso todo dato numérico debe alinearse perfectamente.

**Regla:** aplicar **`tabular-nums`** (`font-variant-numeric: tabular-nums`) en **todos** los siguientes elementos, sin excepción:

| Dato | Ejemplo | Notas |
| :--- | :--- | :--- |
| **Montos monetarios** | `1.250,50` | Facturas, totales, pagos, costos, impuestos (IVA, IGTF). |
| **Cantidades fraccionadas** | `2,5000` | Campos `DECIMAL(15,4)`: venta por peso, litros, fracciones. |
| **Tasas de cambio** | `45,3210` | Tasa BCV y tasas aplicadas a documentos. |
| **Códigos SKU** | `SKU-004512` | Además usar `font-medium` para facilitar su lectura. |
| **RIF / Cédula** | `J-12345678-9` | Siempre en una sola línea, sin saltos. |
| **Números de documento** | `00-000125`, `AAAAMM00000001` | Número de control, correlativos y comprobantes de retención. |

**Implementación en Tailwind:** clase `tabular-nums` (opcionalmente la utilidad compuesta `.num` en el CSS global = `tabular-nums` + `text-right` para columnas numéricas).

**Formato regional:** separador de miles con punto y decimales con coma (`es-VE`). Los montos muestran siempre 2 decimales; las cantidades y tasas, hasta 4 según el campo.

### 2.2. Patrón Visual de Precios Bimoneda

Praxis opera en **Bolívares (VES)** como moneda principal, con referencia en divisas (**USD/EUR**). Este patrón es único y debe usarse en todo lugar donde se muestre un precio o monto (tablas, tarjetas, POS, facturas, totales).

| Elemento | Estilo | Ejemplo |
| :--- | :--- | :--- |
| **Monto principal (VES)** | `font-semibold text-slate-900 tabular-nums` | `Bs. 1.250,50` |
| **Monto de referencia (USD/EUR)** | `text-xs text-slate-500 tabular-nums` | `≈ $ 27,60` |

**Reglas del patrón:**
- El monto en **VES siempre va primero y es el dominante**; la divisa va debajo (en tarjetas y tablas) o a su lado con un espacio pequeño (en líneas compactas).
- En tablas, ambos montos van **alineados a la derecha** (`text-right`), apilados en la misma celda.
- El monto de referencia usa el símbolo `≈` cuando es una conversión por tasa vigente. Si el documento tiene la tasa **congelada** (factura emitida), se muestra sin `≈` y con un `title`/tooltip: "Tasa BCV aplicada: 45,3210 (11/12/2026)".
- **Totales de factura:** el total en VES usa `text-2xl font-bold`; el total en divisas usa `text-sm text-slate-500` inmediatamente debajo.
- **IGTF (3%)** se muestra como línea separada, con su base en divisas indicada en `text-xs`.
- Si el producto está en **otra divisa** (EUR), se usa el símbolo de la divisa correspondiente (`€`); nunca mezclar USD y EUR en la misma línea de referencia.
- Nunca usar color para diferenciar monedas (el color se reserva para estado); la jerarquía se logra con peso y tamaño.

**Ejemplo (celda de tabla):**
```txt
        Bs. 1.250,50     ← font-semibold, slate-900
           ≈ $ 27,60     ← text-xs, slate-500
```

---

## 3. Componentes Base (El "Lego" Visual)

### 3.1. Botones

| Tipo | Estilo | Estados (Hover/Active) | Uso |
| :--- | :--- | :--- | :--- |
| **Primary** | Fondo `primary-600`, texto blanco, `rounded-lg`, sombra suave. | Hover: Fondo `primary-700`. Active: Escala 0.98. | Envío de formularios, acciones principales. |
| **Secondary** | Borde `slate-300`, texto `slate-700`, fondo transparente. | Hover: Fondo `slate-50`. | Cancelar, acciones secundarias. |
| **Ghost (Icono)** | Sin borde, sin fondo, texto `slate-500`. | Hover: Fondo `slate-100`. | Botones de acción en tablas (Editar, Eliminar). |
| **Danger** | Fondo `danger-600`, texto blanco. | Hover: Fondo `danger-700`. | Eliminar registros no fiscales y emitir una Nota de Crédito fiscal. |

**Especificaciones técnicas:**
- Altura mínima: `48px` (para ser tocables en móviles).
- Padding horizontal: `px-6`.
- Redondeo: `rounded-lg`.

**Regla fiscal para facturas emitidas:**
- Una factura emitida **no tiene botón "Eliminar" ni "Anular"**. En su lugar se ofrece la acción **"Emitir Nota de Crédito"** (botón `Danger`), que abre un modal de confirmación con el motivo y los ítems a acreditar.
- El texto de confirmación debe ser: *"Vas a emitir una Nota de Crédito fiscal vinculada a la factura #0001. Esta acción es definitiva y quedará registrada ante el SENIAT."*

### 3.2. Inputs y Formularios

- **Borde:** `border border-slate-200`, redondeado `rounded-lg`.
- **Foco:** Anillo de `primary-500` de 3px de grosor (`focus:ring-2 focus:ring-primary-500`).
- **Placeholder:** Color `slate-400` y estilo `italic`.
- **Etiquetas:** Alineadas arriba del input (`flex flex-col gap-1`).
- **Campos numéricos y de código** (monto, cantidad, SKU, RIF): `tabular-nums` obligatorio (ver 2.1); los montos se alinean a la derecha.

### 3.3. Tarjetas (Cards)

- **Fondo:** Blanco (`bg-white`).
- **Redondeo:** `rounded-2xl`.
- **Sombra:** `shadow-soft` (sombra sutil).
- **Padding:** `p-6`.
- **Espaciado:** Siempre separadas por `gap-4` o `gap-6` en los grids.

### 3.4. Tablas (El corazón del ERP)

- **Diseño:** Bordes horizontales sutiles (`border-b border-slate-100`).
- **Cabecera:** Fondo `slate-50`, texto `slate-600` y `font-semibold`.
- **Filas:** Hover con fondo `slate-50/80`.
- **Alineación:** Números a la derecha (`text-right`), texto a la izquierda (`text-left`).
- **Paginación:** En el footer, con botones "Anterior/Siguiente" estilo `Secondary`.

**Reglas numéricas y bimoneda en tablas:**
- **Toda columna numérica** (montos, cantidades, tasas, stock) usa `tabular-nums text-right`, incluyendo su encabezado, que también se alinea a la derecha.
- Las columnas de **SKU y RIF** usan `tabular-nums` con alineación a la izquierda y no se parten en varias líneas (`whitespace-nowrap`).
- Las columnas de **precio/total** usan el **patrón bimoneda** (sección 2.2): VES arriba en `font-semibold slate-900` y divisa debajo en `text-xs slate-500`.
- Las **cantidades fraccionadas** muestran los decimales significativos del campo (hasta 4) junto a la unidad en `text-xs slate-500` (ej. `2,5000 kg`).
- **Fila de totales** al final de la tabla: fondo `slate-50`, texto `font-semibold`, mismos alineamientos.
- Las acciones de fila para documentos fiscales emitidos solo muestran **"Ver"**, **"Imprimir"** y **"Emitir Nota de Crédito"**; nunca "Eliminar".

### 3.5. Modales

- **Fondo:** `bg-white`, `rounded-2xl`, `shadow-elevated` (sombra más grande).
- **Overlay:** Fondo `slate-900/50` con efecto de desenfoque (`backdrop-blur-sm`).
- **Animación:** Entrada desde abajo hacia arriba (`slide-up` animation de Framer Motion).

---

## 4. Estructura de Layout (La Arquitectura de la Pantalla)

### 4.1. El Sidebar (Navegación principal)
- **Posición:** Fija a la izquierda, ocupando `16rem` (w-64) en desktop.
- **Fondo:** `slate-900` (oscuro) o `white` con borde derecho (Decidir).
- *Decisión:* Usaremos **Fondo Oscuro (`#0F172A`)** para dar contraste y verse más "Premium" (estilo Apple/Linear).
- **Íconos:** Heroicons (Outline) en estado normal, (Solid) en estado activo.
- **Activo:** El ítem seleccionado tiene fondo `primary-600` y texto blanco.

### 4.2. El Header (Barra superior) — "Header Inteligente"
- **Fondo:** Blanco o translúcido con `backdrop-blur`.
- **Contenido (de izquierda a derecha):**
  1. **Título de la página** (a la izquierda).
  2. **Barra de búsqueda global** (acceso rápido).
  3. **Pill de Tasa BCV** (permanente).
  4. **Semáforo de Sincronización Offline/Fiscal** (permanente).
  5. **Notificaciones** (campanita) y **Avatar del usuario**.

> Los elementos 3 y 4 son **permanentes y siempre visibles** en todas las pantallas del comercio (incluido el POS). No se pueden ocultar ni colapsar en desktop.

#### a) Pill de Tasa Oficial BCV vigente

Muestra la tasa oficial del día con acceso rápido a su gestión.

| Propiedad | Especificación |
| :--- | :--- |
| **Forma** | Pill `rounded-full`, `h-9`, `px-3`, borde `slate-200`, fondo `white`. |
| **Contenido** | Ícono de moneda (Heroicons) + etiqueta `BCV` (`text-xs slate-500`) + valor `Bs. 45,3210` (`text-sm font-semibold slate-900 tabular-nums`). |
| **Interacción** | Clic → popover con: tasa vigente, fecha-valor, fuente y hora de actualización, historial reciente (últimos 5 días) y botón "Actualizar tasa" (solo roles autorizados). |
| **Hover** | Fondo `slate-50`, transición 150ms. |
| **Tasa desactualizada** (sin tasa del día) | Borde y texto `warning-600` con punto ámbar y tooltip: "La tasa BCV de hoy aún no está registrada". |
| **Accesibilidad** | `aria-label="Tasa BCV vigente: 45,3210 bolívares por dólar. Abrir detalle"`. |
| **Móvil** | Se compacta mostrando solo el valor (sin etiqueta `BCV`). |

#### b) Semáforo de Sincronización Offline/Fiscal

Indicador de estado de conexión, cola de sincronización (`syncQueue`) y fiscalización. Combina **color + ícono + texto** (nunca solo color, por accesibilidad).

| Estado | Color | Ícono | Texto | Condición |
| :--- | :--- | :--- | :--- | :--- |
| 🟢 **Conectado** | `success-600` (fondo `success-50`) | Check / nube | `Conectado` | Hay conexión y la `syncQueue` está vacía. |
| 🟠 **Modo Offline** | `warning-600` (fondo `warning-50`) | Nube tachada | `Modo Offline · 12 en cola` | Sin conexión; las ventas se guardan localmente. El número es el **contador de ventas en cola** de `syncQueue`. |
| 🔴 **Contingencia Fiscal** | `danger-600` (fondo `danger-50`) | Alerta / escudo | `Contingencia Fiscal · 3 pendientes` | El proveedor fiscal no responde o hay documentos pendientes de fiscalizar. |

**Especificaciones:**
- Forma: pill `rounded-full`, `h-9`, punto de estado de `8px` a la izquierda (con animación de pulso suave solo en Ámbar y Rojo).
- El contador usa `tabular-nums font-semibold`. Si pasa de 99, muestra `99+`.
- **Sincronizando:** cuando hay conexión y se está vaciando la cola, mostrar estado Verde con ícono de sincronización girando y el texto `Sincronizando · 5 restantes`.
- **Clic → panel desplegable** con: estado detallado, lista resumida de documentos en cola, hora de la última sincronización exitosa, botón "Sincronizar ahora" y enlace al **Panel de Contingencia Fiscal**.
- **Prioridad:** si coexisten Offline y Contingencia, se muestra **Rojo** (el más grave).
- **Cambios de estado:** notificar con un toast ("Conexión restablecida. Sincronizando 12 ventas…") y anunciar con `aria-live="polite"`.
- **Móvil:** se reduce al punto de estado + contador (sin texto); el texto completo aparece al tocar.
- **Regla:** el semáforo nunca se oculta en el POS; es información crítica para el cajero.

### 4.3. Responsive (Mobile First)
- **Mobile (< 768px):** Sidebar se oculta y se muestra mediante un botón "Hamburguesa". El contenido ocupa el 100% del ancho. El Header conserva el pill BCV y el semáforo en versión compacta.
- **Tablet/Desktop:** Sidebar visible siempre.

### 4.4. Identidad del Portal B2B y Formularios Dinámicos Multisectoriales

#### 4.4.1. Portal de Proveedores B2B vs. Panel del Comercio

El Portal B2B comparte el mismo sistema de diseño (paleta, Inter, componentes), pero debe ser **inequívocamente distinguible** del panel del comercio comprador para evitar errores de contexto (por ejemplo, creer que se está en la cuenta equivocada).

| Elemento | Panel del Comercio (comprador) | Portal de Proveedores B2B |
| :--- | :--- | :--- |
| **Badge en Sidebar** | Sin badge (o nombre de la empresa y sector). | Badge fijo bajo el logo: `PORTAL PROVEEDOR` (pill `bg-primary-600/20 text-primary-200`, `text-xs font-semibold uppercase tracking-wide`) con ícono de portal/handshake. |
| **Badge en Header** | Nombre de la empresa y sucursal activa. | Pill `Portal B2B` (`bg-primary-50 text-primary-700 border-primary-200`) junto al título de la página. |
| **Sidebar** | Fondo `slate-900`, ítem activo `primary-600`. | Fondo `slate-900` con **franja superior de 3px `primary-500`** como acento diferenciador; el resto igual. |
| **Navegación** | Inventario, Compras, Ventas, POS, Reportes… | Solo: Dashboard, Órdenes asignadas, Cotizaciones, Catálogo, Mensajes. |
| **Header** | Incluye pill BCV y semáforo offline/fiscal. | **No incluye** semáforo offline/fiscal (no opera POS); mantiene pill BCV solo si cotiza en bolívares. |
| **Login** | Pantalla de acceso del comercio. | Pantalla propia con el texto "Portal de Proveedores" y el nombre del comercio que lo invita (si aplica). |

**Reglas adicionales:**
- Prohibido usar un color de marca nuevo para el portal; la diferenciación se logra con **badge, franja de acento y navegación**, no con otra paleta.
- Los mensajes y cotizaciones muestran claramente el **rol del interlocutor** con un pill (`Comprador` / `Proveedor`), con la misma estructura visual en ambos lados.
- Los estados de cotización usan los colores semánticos: `Pendiente` (warning), `Aceptada` (success), `Rechazada` (danger), `Borrador` (slate).
- Cuando el proveedor también es empresa Praxis vinculada (Puente B2B), se muestra el badge `Empresa Praxis` en el directorio de proveedores del comprador.
- El proveedor **nunca** ve datos internos del comprador (inventario, costos, otros proveedores); la interfaz no debe dar pistas de su existencia.

#### 4.4.2. Formularios Dinámicos (`dynamic-forms`) Multisectoriales

Los formularios de producto y otros recursos cambian sus campos según el sector de la empresa (`PHARMACY`, `BAKERY`, `AUTO_PARTS`), pero **la experiencia visual debe ser idéntica** en todos los sectores.

**Layout (grid):**

| Breakpoint | Columnas | Clase base |
| :--- | :--- | :--- |
| **Mobile (< 768px)** | **1 columna** | `grid grid-cols-1 gap-4` |
| **Desktop (≥ 768px)** | **2 columnas** | `md:grid-cols-2 gap-x-6 gap-y-4` |

**Reglas de diseño:**
1. **Orden de bloques:** primero los campos **comunes** (nombre, SKU, categoría, marca, precios, impuestos) y después la sección **"Atributos del sector"** (campos de `custom_attributes`).
2. **Separación de secciones:** cada bloque va en una tarjeta (`rounded-2xl`, `p-6`) con título H3 y descripción corta (`text-sm slate-600`). La sección de atributos lleva un badge del sector (ej. `Farmacia`) en `text-xs`.
3. **Campos de ancho completo** (`md:col-span-2`): descripción, textareas, listas largas, tablas de ítems y selectores múltiples. Todo lo demás ocupa una columna.
4. **Mapeo de tipo de campo → componente** (siempre los mismos componentes base de 3.2):

| Tipo de atributo | Componente | Notas |
| :--- | :--- | :--- |
| Texto | Input | `placeholder` con ejemplo del sector. |
| Número / decimal | Input numérico | `tabular-nums text-right`, con unidad en el sufijo (`kg`, `L`, `Bs.`). |
| Fecha | Date picker | Vencimiento resaltado en `warning-600` si está próximo. |
| Selección | Select / Combobox | Con búsqueda si hay más de 7 opciones. |
| Sí/No | Toggle | Etiqueta descriptiva a la derecha. |

5. **Etiquetas y ayuda:** etiqueta arriba (`text-sm font-medium slate-600`), texto de ayuda debajo (`text-xs slate-500`) y errores en `danger-600` con ícono. Los campos obligatorios se marcan con `*` y `aria-required`.
6. **Validación:** en línea al salir del campo (`onBlur`) y resumen al enviar; el foco se mueve al primer error.
7. **Acciones:** barra inferior con `Cancelar` (Secondary) y `Guardar` (Primary) alineados a la derecha, fija (`sticky bottom-0`) en móvil.
8. **Cambio de sector sin sorpresas:** los campos se renderizan desde el esquema; no se permiten diseños especiales por sector (cero excepciones de estilo).

**Ejemplos de atributos por sector (referencia, no exhaustivo):**

| Sector | Atributos de ejemplo |
| :--- | :--- |
| `PHARMACY` | Principio activo, laboratorio, concentración, lote, fecha de vencimiento, requiere récipe (toggle), exento de IVA (toggle). |
| `BAKERY` | Unidad de venta (kg/unidad), peso por porción, ingredientes/alérgenos, vida útil (horas), receta base. |
| `AUTO_PARTS` | Marca del vehículo, modelo, año desde/hasta, número de parte OEM, posición (delantero/trasero), garantía. |

---

## 5. Micro-interacciones (El "Aesthetic")

| Interacción | Efecto | Duración |
| :--- | :--- | :--- |
| **Hover en botón** | Cambio de color de fondo o elevación (sombra). | 150ms (ease-in-out) |
| **Clic en botón** | Escala a 0.98 (efecto de presión). | 100ms |
| **Apertura de Modal** | Fade-in del overlay + Slide-up del contenido. | 250ms |
| **Carga de datos** | Esqueletos (Skeletons) en lugar de spinners circulares. | Animación de pulso. |
| **Notificaciones (Toast)** | Entrada deslizándose desde la derecha. | 300ms, desaparece a los 5s. |
| **Cambio de estado del semáforo** | Transición suave de color + toast informativo. | 200ms |
| **Actualización de tasa BCV** | Destello sutil del pill (`primary-50`) al cambiar el valor. | 400ms |

> Respetar `prefers-reduced-motion`: desactivar pulsos y deslizamientos para usuarios que lo soliciten.

---

## 6. Tono y Voz (Copywriting)

Aunque es un ERP (datos duros), la comunicación con el usuario debe ser **cercana, clara y profesional**.

| Contexto | Ejemplo de copia (Texto) | Evitar |
| :--- | :--- | :--- |
| **Botón de acción** | "Crear Factura", "Guardar Cambios" | "Enviar", "OK" |
| **Eliminar recurso** | "¿Estás seguro de eliminar este producto? Esta acción no se puede deshacer." | "¿Borrar?" |
| **Corregir factura emitida** | "Emitir Nota de Crédito" | "Anular factura", "Eliminar factura" |
| **Campo vacío** | "Busca un producto por nombre o SKU..." | "Ingrese texto" |
| **Éxito** | "¡Factura emitida con éxito! ID: #0001" | "Guardado" |
| **Éxito (Nota de Crédito)** | "Nota de Crédito emitida con éxito. Vinculada a la factura #0001." | "Factura anulada" |
| **Modo offline** | "Sin conexión. Tus ventas se guardan y se enviarán automáticamente." | "Error de red" |
| **Contingencia fiscal** | "No pudimos fiscalizar 3 documentos. Revisa el Panel de Contingencia." | "Falló la impresora" |

---

## 7. 🚫 Prohibiciones (Anti-patrones)

- **No usar rojo (`danger`) para botones que no sean destructivos o de corrección fiscal definitiva** (eliminar, emitir Nota de Crédito).
- **No usar los términos "anular" o "eliminar" para facturas emitidas**; usar siempre "Emitir Nota de Crédito".
- **No mezclar 3 tipos de redondeo en la misma página** (ej. unos bordes cuadrados y otros circulares).
- **No usar sombras negras duras (`shadow-2xl` con `#000`)**. Siempre sombras azuladas/grisáceas sutiles.
- **No centrar el texto en las tablas** (excepto en columnas de ID o Estado). La alineación por defecto debe ser a la izquierda; los números, a la derecha.
- **No mostrar cifras sin `tabular-nums`** (montos, cantidades, tasas, SKU, RIF).
- **No mostrar un precio solo en una moneda**: siempre aplicar el patrón bimoneda (VES principal + referencia en divisas) donde corresponda.
- **No indicar el estado de sincronización solo con color**: siempre acompañarlo de ícono y texto.
- **No ocultar el pill BCV ni el semáforo de sincronización** en el POS ni en pantallas del comercio.
- **No usar paletas distintas para el Portal B2B**: se diferencia solo con badge, franja de acento y navegación.
- **No sobrecargar el Dashboard** con más de 6 métricas (KPI). Si hay más, irán en páginas de reportes específicos.
- **No crear formularios dinámicos con layouts propios por sector**: siempre grid de 2 columnas (desktop) / 1 columna (móvil).

---

## 8. Referencias Visuales

- **Sidebar:** Similar a **Linear** o **Notion** (texto blanco sobre fondo oscuro, íconos claros).
- **Tablas:** Similar a **Airtable** o **Monday** (limpias, con hover suave).
- **Formularios:** Similar a **Stripe** (etiquetas claras, foco azul brillante).
- **Dashboard:** Similar a **Apple Business Manager** (tarjetas blancas con sombra, métricas grandes y claras).
- **Indicadores de estado (semáforo/pills):** Similar al estado de conexión de **Linear** y las *status pills* de **Stripe Dashboard**.

---

## 9. 📝 Historial de Cambios

| Versión | Fecha | Cambios |
| :--- | :--- | :--- |
| 2.1 | 2026-12-11 | Lenguaje fiscal ("Emitir Nota de Crédito fiscal" en lugar de anular) en secciones 1, 3.1, 6 y 7. Nueva regla `tabular-nums` (2.1, 3.2, 3.4) y patrón de precios bimoneda VES/USD-EUR (2.2, 3.4). Header inteligente con pill BCV y semáforo Offline/Fiscal (4.2). Nueva sección 4.4: identidad del Portal B2B y reglas de `dynamic-forms` multisectoriales. Nuevas micro-interacciones, copys y prohibiciones. |
| 1.0 | 2026-07-28 | Versión inicial. |
