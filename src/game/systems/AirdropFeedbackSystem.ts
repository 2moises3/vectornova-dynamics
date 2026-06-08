import type { AirdropLevel } from "../types/AirdropLevel";

export class AirdropFeedbackSystem {
  public explain(error: number, success: boolean, level: AirdropLevel): string {
    if (success) {
      return "El paquete fue soltado en el momento exacto. Su velocidad horizontal y tiempo de caida coincidieron con la zona.";
    }
    
    // error > 0 significa que cayó DESPUÉS (overshoot)
    // error < 0 significa que cayó ANTES (undershoot)
    
    const timing = error < 0
      ? "Soltaste el paquete demasiado temprano. Al conservar la velocidad horizontal del dron, no alcanzo a llegar al objetivo."
      : "Soltaste el paquete demasiado tarde. Como conserva la velocidad horizontal del dron, avanzo mas alla del objetivo.";
      
    const gravity = level.gravity.value < 5
      ? " Ademas, la baja gravedad aumento el tiempo de vuelo, haciendo que el paquete viaje mas lejos horizontalmente."
      : level.gravity.value > 15 
      ? " La alta gravedad hizo que cayera muy rapido, dando menos tiempo para avanzar."
      : "";
      
    const wind = level.windAcceleration > 0
      ? " El viento a favor tambien incremento su desplazamiento."
      : level.windAcceleration < 0 
      ? " El viento en contra lo freno."
      : "";
      
    return timing + gravity + wind;
  }
}
