import type { InterceptionLevel } from "../types/InterceptionLevel";

/**
 * Five interception levels, ordered by difficulty.
 * World coords: x=0 is left edge of simulation, y=0 is ground level.
 * Simulation world is ~190 m wide x ~136 m tall at 4 px/m scale.
 * Enemy always travels left-to-right or right-to-left depending on level.
 * Protected zone is in the left third (x < 60 m).
 * Defender base is inside the protected zone (x = 30 m).
 */
export const INTERCEPTION_LEVELS: InterceptionLevel[] = [
  {
    id: 1,
    name: "Amenaza lenta",
    description: "Misil enemigo lento con trayectoria horizontal. Radio de colision amplio.",
    objectiveText: "Intercepta el misil enemigo antes de que cruce la zona protegida.",
    enemyStartX: 175,
    enemyStartY: 100,
    enemyVelocity: 18,
    enemyAngleDeg: 180,      // purely horizontal, going left; gravity brings it down
    enemyGravity: { id: "earth", name: "Tierra", value: 9.81 },
    defenderBaseX: 30,
    suggestedVelocity: 74,
    suggestedAngle: 42.5,
    collisionRadius: 18,
    maxAttempts: { easy: 5, normal: 4, expert: 3 },
    protectedZoneX: 70,
    protectedZoneWidth: 48,
    enemyLaunchDelay: 1.0,
    educationalHint:
      "Para interceptar necesitas llegar al mismo punto al mismo tiempo que el enemigo. Con gravedad terrestre y misil horizontal, el enemigo desciende parabolicamente. Ajusta el angulo para alcanzar la trayectoria enemiga.",
  },
  {
    id: 2,
    name: "Cruce elevado",
    description: "El misil enemigo aparece mas alto y con mayor velocidad. Requiere mas angulo.",
    objectiveText: "El enemigo viaja mas alto. Lanza con mayor angulo para alcanzarlo.",
    enemyStartX: 170,
    enemyStartY: 120,
    enemyVelocity: 24,
    enemyAngleDeg: 190,     // slightly downward + leftward
    enemyGravity: { id: "earth", name: "Tierra", value: 9.81 },
    defenderBaseX: 30,
    suggestedVelocity: 72.5,
    suggestedAngle: 50.5,
    collisionRadius: 14,
    maxAttempts: { easy: 5, normal: 4, expert: 3 },
    protectedZoneX: 42,
    protectedZoneWidth: 45,
    enemyLaunchDelay: 1.0,
    educationalHint:
      "Cuanto mas alto y rapido viaja el enemigo, mas tiempo tienes para disparar pero necesitas mayor velocidad vertical. Aumentar el angulo de lanzamiento sube la trayectoria del defensor.",
  },
  {
    id: 3,
    name: "Amenaza rapida",
    description: "Misil enemigo mas veloz, menor margen de tiempo para interceptar.",
    objectiveText: "El enemigo viaja rapido. Calcula bien el tiempo de vuelo del defensor.",
    enemyStartX: 165,
    enemyStartY: 90,
    enemyVelocity: 36,
    enemyAngleDeg: 185,     // mostly left, slight downward
    enemyGravity: { id: "earth", name: "Tierra", value: 9.81 },
    defenderBaseX: 30,
    suggestedVelocity: 52.5,
    suggestedAngle: 53,
    collisionRadius: 12,
    maxAttempts: { easy: 5, normal: 4, expert: 3 },
    protectedZoneX: 2,
    protectedZoneWidth: 45,
    enemyLaunchDelay: 0.8,
    educationalHint:
      "Un misil mas rapido llega antes al destino. Para interceptarlo necesitas reducir el tiempo de vuelo del defensor: usa mayor velocidad o menor angulo para trayectoria mas plana y rapida.",
  },
  {
    id: 4,
    name: "Gravedad alterada",
    description: "Combate en gravedad marciana (3.71 m/s2). La trayectoria cambia radicalmente.",
    objectiveText: "Con gravedad marciana los misiles caen mas lento. Ajusta tus calculos.",
    enemyStartX: 170,
    enemyStartY: 90,
    enemyVelocity: 22,
    enemyAngleDeg: 180,
    enemyGravity: { id: "mars", name: "Marte", value: 3.71 },
    defenderBaseX: 30,
    suggestedVelocity: 66,
    suggestedAngle: 43,
    defenderGravity: { id: "mars", name: "Marte", value: 3.71 },
    collisionRadius: 14,
    maxAttempts: { easy: 5, normal: 4, expert: 3 },
    protectedZoneX: 0,
    protectedZoneWidth: 42,
    enemyLaunchDelay: 1.2,
    educationalHint:
      "Con g=3.71 m/s2 (Marte) los misiles vuelan mas tiempo y alcanzan mayor altura. La ventana de intercepcion es mas amplia pero el punto de cruce cambia. La fisica es la misma, solo cambia la escala temporal.",
  },
  {
    id: 5,
    name: "Ventana critica",
    description: "Radio de colision reducido, menos intentos. Maxima precision requerida.",
    objectiveText: "Solo una ventana estrecha de intercepcion. Precision absoluta.",
    enemyStartX: 168,
    enemyStartY: 110,
    enemyVelocity: 30,
    enemyAngleDeg: 188,
    enemyGravity: { id: "earth", name: "Tierra", value: 9.81 },
    defenderBaseX: 30,
    suggestedVelocity: 64,
    suggestedAngle: 52.5,
    collisionRadius: 8,
    maxAttempts: { easy: 4, normal: 3, expert: 2 },
    protectedZoneX: 18,
    protectedZoneWidth: 45,
    enemyLaunchDelay: 0.8,
    educationalHint:
      "Radio de colision pequeno exige maxima precision. Calcula cuidadosamente donde se cruzan las trayectorias. En Modo Ayuda puedes ver el punto de cruce predicho. Ajusta hasta que el punto de intercepcion este dentro del radio.",
  },
];
