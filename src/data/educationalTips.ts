import type { MissionId } from "./missionConfigs";

export const EDUCATIONAL_TIPS: Record<MissionId, readonly string[]> = {
  naval: [
    "La componente horizontal permanece constante si se ignora la resistencia del aire.",
    "La velocidad de la plataforma se suma a la componente horizontal del proyectil.",
    "Una gravedad menor aumenta el tiempo de vuelo y el alcance.",
  ],
  interception: [
    "Interceptar requiere coincidir en posición y tiempo.",
    "La distancia relativa permite medir qué tan cerca están dos trayectorias.",
  ],
  airdrop: [
    "La carga conserva la velocidad horizontal del dron al ser liberada.",
    "La altura controla el tiempo disponible antes del impacto.",
  ],
};
