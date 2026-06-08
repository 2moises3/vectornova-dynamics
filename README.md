# VectorNova Dynamics Pro 🚀

Simulador educativo de cinemática construido con **Vite, TypeScript, React y Phaser 3**.

## 🎨 Identidad Visual y Estética (Neobruta-Retro)
El proyecto no es solo una calculadora de física, es una experiencia inmersiva con un diseño **"Modern Premium Arcade"**:
- **Pixel-Art Inmersivo:** Fondos gigantes (islas, nubes, estrellas) anclados en capas inferiores (`z-index: 0`) con alineación calculada al milímetro para no opacar el contenido funcional.
- **UI Ultra-Moderna:** Interfaz premium con glassmorphism sutil, bordes gruesos, esquinas redondeadas y contraste alto brutalista (`z-index` de 10 a 50).
- **Efectos Stop-Motion:** Las vistas y menús se ensamblan mediante transiciones segmentadas (estilo fotogramas de 2 segundos), dando una personalidad nostálgica y robótica.
- **Micro-interacciones:** Tarjetas de misión con efecto "retro pop-out" agresivo al pasar el mouse.

*(Para las reglas exactas de calibración del Header y layouts, revisa la "Biblia de Diseño" en el archivo `vectornova_ui_ux_context.md` incluido en el repo).*

## ⚙️ Comandos
Aclaración sobre tu duda: **No necesitas hacer `build` antes de `dev`**. Vite hace todo "al vuelo" súper rápido. El comando `preview` y `build` solo se usan cuando ya terminaste de programar y quieres subir el código a producción (como a Vercel o Netlify).

### 💻 Para Desarrollar (El que usarás siempre)
```bash
npm install     # Instala las dependencias (solo la primera vez que clonas el repo)
npm run dev     # Abre el servidor local. Todos los cambios que hagas se verán al instante
```

### 🚀 Para Desplegar a Producción (Solo al final del proyecto)
```bash
npm run build   # Empaqueta y minifica todo el proyecto para producción
npm run preview # Abre un servidor local para que puedas probar cómo quedó ese paquete final
```

## 🎬 Flujo Inicial
1. **Pre-carga Oculta (Ghost Load):** El Header y los fondos se pre-renderizan silenciosamente.
2. **Telón Arcade:** Splash screen con animación de puertas metálicas gigantes abriéndose.
3. **Hub Principal (Mission Select):** Selector de misiones con animaciones stop-motion de entrada. Header estático de navegación superior con badges y utilidades.

## 🏗️ Arquitectura
*   `src/react/`: Contiene la interfaz envolvente moderna (App, Header, Selector de Misiones).
*   `src/scenes/`: Flujos y pantallas internas manejadas por el motor Phaser.
*   `src/physics/`: Motor físico puro (gravedad, predicción de trayectorias, colisiones).
*   `src/entities/`: Componentes y objetos visuales del simulador (Misiles, Barcos, Drones).
*   `src/game/`: Sistemas, efectos visuales de radar/scanlines, y lógica dura del juego.

---
**Nota Técnica:** Los gráficos in-game del simulador se generan matemáticamente en tiempo real mediante *Phaser Graphics*.
