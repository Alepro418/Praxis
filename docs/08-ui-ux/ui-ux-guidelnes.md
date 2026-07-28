# 🎨 Guía de Estilo UI/UX - Praxis ERP/CRM

**Versión:** 1.0  
**Fecha:** 2026-07-28  
**Inspiración:** Apple (claridad, limpieza) + Instagram (calidez, interacción) + Linear (herramientas modernas)  

---

## 1. Principios Fundamentales de UX (Experiencia de Usuario)

Estos principios son **inviolables**. Toda decisión de diseño debe alinearse con ellos:

| Principio | Descripción | Ejemplo práctico |
| :--- | :--- | :--- |
| **Claridad ante todo** | El usuario debe entender qué hacer sin leer manuales. | Los botones primarios deben ser azules y estar en lugares predecibles. |
| **Jerarquía Visual** | Lo más importante debe ser lo más grande y visible. | Los totales de factura deben estar en negrita y con un tamaño mayor que los detalles de la tabla. |
| **Consistencia** | Lo que funciona en un lado, funciona en todos. | El botón "Guardar" siempre es azul (`Primary`) y está en la esquina inferior derecha de todos los modales. |
| **Feedback Inmediato** | El sistema responde a cada acción del usuario. | Mostrar un spinner en el botón al hacer clic, o un toast de confirmación al guardar. |
| **Tolerancia al error** | Permitir deshacer acciones o confirmar antes de eliminar. | Siempre preguntar "¿Estás seguro?" antes de eliminar un producto o anular una factura. |
| **Accesibilidad** | El sistema debe ser usable por personas con discapacidades. | Contraste de color AA+ (ej. `#1D4ED8` sobre fondo blanco), navegación por teclado (TAB), y etiquetas `aria-label` en íconos. |

---

## 2. Identidad Visual (La "Marca")

### Paleta de Colores Oficial

| Rol | Color (Hex) | Token de Tailwind | Uso |
| :--- | :--- | :--- | :--- |
| **Primario (Acción)** | `#2563EB` | `primary-600` | Botones principales, enlaces, checkboxes, foco de inputs. |
| **Primario (Hover)** | `#1D4ED8` | `primary-700` | Al pasar el mouse sobre botones/enlaces. |
| **Éxito** | `#059669` | `success-600` | Confirmaciones, estados "Pagado", "Activo". |
| **Advertencia** | `#D97706` | `warning-600` | Stock bajo, fechas de vencimiento próximas. |
| **Peligro** | `#DC2626` | `danger-600` | Eliminar, anular, errores críticos, stock agotado. |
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

---

## 3. Componentes Base (El "Lego" Visual)

### 3.1. Botones

| Tipo | Estilo | Estados (Hover/Active) | Uso |
| :--- | :--- | :--- | :--- |
| **Primary** | Fondo `primary-600`, texto blanco, `rounded-lg`, sombra suave. | Hover: Fondo `primary-700`. Active: Escala 0.98. | Envío de formularios, acciones principales. |
| **Secondary** | Borde `slate-300`, texto `slate-700`, fondo transparente. | Hover: Fondo `slate-50`. | Cancelar, acciones secundarias. |
| **Ghost (Icono)** | Sin borde, sin fondo, texto `slate-500`. | Hover: Fondo `slate-100`. | Botones de acción en tablas (Editar, Eliminar). |
| **Danger** | Fondo `danger-600`, texto blanco. | Hover: Fondo `danger-700`. | Eliminar, anular definitivamente. |

**Especificaciones técnicas:**
- Altura mínima: `48px` (para ser tocables en móviles).
- Padding horizontal: `px-6`.
- Redondeo: `rounded-lg`.

### 3.2. Inputs y Formularios

- **Borde:** `border border-slate-200`, redondeado `rounded-lg`.
- **Foco:** Anillo de `primary-500` de 3px de grosor (`focus:ring-2 focus:ring-primary-500`).
- **Placeholder:** Color `slate-400` y estilo `italic`.
- **Etiquetas:** Alineadas arriba del input (`flex flex-col gap-1`).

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

### 4.2. El Header (Barra superior)
- **Fondo:** Blanco o translúcido con `backdrop-blur`.
- **Contenido:** Título de la página a la izquierda, y a la derecha: Barra de búsqueda global (acceso rápido), Notificaciones (campanita) y Avatar del usuario.

### 4.3. Responsive (Mobile First)
- **Mobile (< 768px):** Sidebar se oculta y se muestra mediante un botón "Hamburguesa". El contenido ocupa el 100% del ancho.
- **Tablet/Desktop:** Sidebar visible siempre.

---

## 5. Micro-interacciones (El "Aesthetic")

| Interacción | Efecto | Duración |
| :--- | :--- | :--- |
| **Hover en botón** | Cambio de color de fondo o elevación (sombra). | 150ms (ease-in-out) |
| **Clic en botón** | Escala a 0.98 (efecto de presión). | 100ms |
| **Apertura de Modal** | Fade-in del overlay + Slide-up del contenido. | 250ms |
| **Carga de datos** | Esqueletos (Skeletons) en lugar de spinners circulares. | Animación de pulso. |
| **Notificaciones (Toast)** | Entrada deslizándose desde la derecha. | 300ms, desaparece a los 5s. |

---

## 6. Tono y Voz (Copywriting)

Aunque es un ERP (datos duros), la comunicación con el usuario debe ser **cercana, clara y profesional**.

| Contexto | Ejemplo de copia (Texto) | Evitar |
| :--- | :--- | :--- |
| **Botón de acción** | "Crear Factura", "Guardar Cambios" | "Enviar", "OK" |
| **Eliminar recurso** | "¿Estás seguro de eliminar este producto? Esta acción no se puede deshacer." | "¿Borrar?" |
| **Campo vacío** | "Busca un producto por nombre o SKU..." | "Ingrese texto" |
| **Éxito** | "¡Factura emitida con éxito! ID: #0001" | "Guardado" |

---

## 7. 🚫 Prohibiciones (Anti-patrones)

- **No usar rojo (`danger`) para botones que no sean destructivos.**
- **No mezclar 3 tipos de redondeo en la misma página** (ej. unos bordes cuadrados y otros circulares).
- **No usar sombras negras duras (`shadow-2xl` con `#000`)**. Siempre sombras azuladas/grisáceas sutiles.
- **No centrar el texto en las tablas** (excepto en columnas de ID o Estado). La alineación por defecto debe ser a la izquierda.
- **No sobrecargar el Dashboard** con más de 6 métricas (KPI). Si hay más, irán en páginas de reportes específicos.

---

## 8. Referencias Visuales

- **Sidebar:** Similar a **Linear** o **Notion** (texto blanco sobre fondo oscuro, íconos claros).
- **Tablas:** Similar a **Airtable** o **Monday** (limpias, con hover suave).
- **Formularios:** Similar a **Stripe** (etiquetas claras, foco azul brillante).
- **Dashboard:** Similar a **Apple Business Manager** (tarjetas blancas con sombra, métricas grandes y claras).

---