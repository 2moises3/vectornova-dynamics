# VectorNova Dynamics Pro

Simulador educativo de cinemática construido con Vite, TypeScript y Phaser 3.
La Fase 4 incorpora un sistema visual claro, un splash premium con carga
automática y una transición de puertas metálicas hacia las simulaciones.

## Comandos

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Flujo inicial

```text
Splash con logo y cargador
→ apertura de puertas metálicas
→ selector de simulaciones
```

## Arquitectura

- `src/scenes`: flujo y pantallas del juego.
- `src/physics`: motor cinemático, gravedad, predicción y colisiones.
- `src/entities`: ilustraciones y objetos visuales reutilizables.
- `src/systems`: misión, cámara, puntuación y tutorial.
- `src/ui`: panel de control, HUD y telemetría.
- `src/game/theme`: paleta y tipografías.
- `src/game/ui`: controles numéricos, botones, tarjetas, selector y feedback.
- `src/game/systems`: validación, predicción y renderizado de trayectorias.
- `src/game/effects`: transiciones y efectos reutilizables.
- `src/data`: configuraciones y contenido educativo.

## Estado de las simulaciones

- Combate Naval: jugable con valores decimales, gravedad personalizada,
  predicción en tiempo real, modos Ayuda y Reto y feedback de impacto.
- Intercepción de Misiles: módulo base navegable.
- Airdrop con Dron: módulo base navegable.

Los gráficos se generan en tiempo real mediante Phaser Graphics. No se usan
recursos externos ni imágenes con restricciones de copyright.
