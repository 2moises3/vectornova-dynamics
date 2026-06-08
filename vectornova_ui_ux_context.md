# VectorNova Dynamics Pro - UI/UX & Architecture Bible

Este documento contiene todo el contexto, reglas de diseño, estructura y "feeling" de la interfaz de **VectorNova Dynamics Pro**. **IMPORTANTE PARA LA IA:** Lee este documento entero antes de realizar cualquier cambio en el frontend para asegurar la consistencia del diseño.

## 1. Identidad Visual y Estética
*   **Estilo Principal:** "Neobruta-Retro" o "Modern Premium Arcade".
*   **Concepto:** Una fusión entre elementos de fondo pixel-art (retro 8-bit, islas, nubes, estrellas) y componentes de interfaz de usuario ultra-modernos, limpios y premium (bordes gruesos, esquinas muy redondeadas, glassmorphism sutil).
*   **Colores:**
    *   **Fondos:** Tonos cálidos off-white/crema para emular papel o plásticos de consolas antiguas (ej. `#F9F7F1`).
    *   **Acentos Arcade:** Amarillos vibrantes (`bg-yellow-400`), Naranjas, y Azules eléctricos (`bg-blue-600` a `bg-blue-500` en hover).
    *   **Textos y Bordes:** Tonos oscuros profundos (Navy/Slate) como `slate-900` para un alto contraste brutalista.
*   **Tipografía:** Fuentes modernas, geométricas y de gran peso (ExtraBold/Black) para los títulos, a menudo en MAYÚSCULAS para dar ese toque de "Letrero de Arcade".
*   **Interactividad (Feedback):** Todos los botones y tarjetas deben tener un hover notable. Las tarjetas tienen un efecto retro donde "sobresalen" o se levantan agresivamente al pasar el mouse (pop-out effect).

## 2. Estructura de Layout (Z-Index estricto)
El control de capas (`z-index`) es crítico para que los elementos pixel-art gigantes no bloqueen los clics de la interfaz.
*   `z-0` e inferiores: Imágenes puramente decorativas (nubes, islas pixel art, fondos dinámicos).
*   `z-10` a `z-30`: Contenido interactivo principal (tarjetas de misiones, barras de progreso).
*   `z-40` a `z-50`: Header permanente y modales.

## 3. Componentes Clave

### A. El Header (`Header.tsx`)
El Header es el componente más perfeccionado. **Debe mantenerse estático y permanente** en pantalla, actuando como un ancla visual que NO se ve afectada por las transiciones de las pantallas inferiores.
*   **Layout Flex:** Usa una estructura inteligente de flexbox:
    *   `flex-none` para los contenedores funcionales (Logo, Badge Central, Botones de Control).
    *   `flex-1` para los "huecos" o espacios vacíos entre ellos.
*   **Centrado de Assets:** Dentro de los huecos (`flex-1`), habitan las imágenes decorativas gigantes (`header 1.png` y `header 2.png`).
    *   Tienen `max-w-none` y `h-[140%]` para desbordar hacia abajo y mantenerse enormes.
    *   Están ancladas al suelo (`absolute bottom-0`).
    *   **Regla de Oro de Posicionamiento:** Como las imágenes PNG tienen estrellas y nubes asimétricas, el centrado matemático clásico (`-translate-x-1/2`) no sirve. Se utilizan traducciones manuales quirúrgicas (ej. `-translate-x-[35%]` y `-translate-x-[62%]`) para que el "Centro de Gravedad" (la isla principal con los arbolitos) quede perfectamente centrado en medio del hueco visual.

### B. Transiciones y Animaciones (Stop-Motion Arcade)
*   Las pantallas de contenido (como el `MissionSelectScreen`) no entran con un simple "fade in".
*   **Entrada Arcade:** Cuando se abren las "puertas" (o se carga la vista), los elementos de la interfaz entran desde diferentes bordes de la pantalla (arriba, abajo, lados).
*   **Timing:** Esta transición dura aproximadamente **2 segundos**.
*   **Efecto Stop-Motion:** La animación simula fotogramas pausados ("caminando" a sus posiciones) en lugar de un deslizamiento fluido de 60fps, dándole una personalidad robótica/arcade al ensamblaje de la interfaz.

## 4. Próximos Pasos & Lógica de Trabajo
1.  **Carga Fantasma (Pre-render):** El Header y los fondos base siempre deben estar renderizados bajo el "telón" de carga para evitar parpadeos visuales (flashes).
2.  **Misiones (Vistas Futuras):** Al diseñar las vistas dentro de una misión específica (Laboratorio, Naval, Dron), se debe respetar esta misma lógica: UI limpia por encima, arte inmersivo escalado sin `shrink` por debajo, y transiciones bruscas con estilo arcade.

---
**Instrucción Final para la IA que lea esto:** Actúa asumiendo que tú mismo construiste y calibraste este layout. No alteres las proporciones del Header sin permiso expreso y mantén el diseño premium con identidad retro intacto.
