export type MissionId = "naval" | "interception" | "airdrop";

export interface MissionConfig {
  id: MissionId;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  educationalContext: string;
  difficulty: string;
  sceneKey: string;
  accent: number;
  available: boolean;
}

export const MISSION_CONFIGS: readonly MissionConfig[] = [
  {
    id: "naval",
    index: "01",
    title: "Combate Naval",
    subtitle: "Tiro parabólico relativo",
    description: "Ajusta velocidad y ángulo para alcanzar el objetivo.",
    educationalContext: "Aprende cómo interactúan la gravedad y las componentes de velocidad para formar una trayectoria curva perfecta.",
    difficulty: "Balística",
    sceneKey: "NavalBattleScene",
    accent: 0x2563eb,
    available: true,
  },
  {
    id: "interception",
    index: "02",
    title: "Intercepción de Misiles",
    subtitle: "Cruce de trayectorias",
    description: "Encuentra el punto donde dos trayectorias se cruzan.",
    educationalContext: "Descubre cómo los sistemas de radar predicen colisiones analizando velocidades relativas y vectores en el tiempo.",
    difficulty: "Intercepción",
    sceneKey: "InterceptionScene",
    accent: 0xf97316,
    available: true,
  },
  {
    id: "airdrop",
    index: "03",
    title: "Airdrop con Dron",
    subtitle: "Movimiento semiparabólico",
    description: "Suelta la carga en el instante exacto.",
    educationalContext: "Comprende el principio de inercia: la carga lanzada hereda la velocidad horizontal del dron mientras cae.",
    difficulty: "Caída libre",
    sceneKey: "AirdropScene",
    accent: 0x06b6d4,
    available: true,
  },
] as const;
