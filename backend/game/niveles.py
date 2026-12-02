"""Configuración de niveles y su progresión."""

NIVELES = {
    "Basico": {"min_puntos": 0, "repeticiones_objetivo": 5},
    "Intermedio": {"min_puntos": 50, "repeticiones_objetivo": 8},
    "Avanzado": {"min_puntos": 120, "repeticiones_objetivo": 10},
}


def obtener_nivel(puntos: int) -> str:
    if puntos >= NIVELES["Avanzado"]["min_puntos"]:
        return "Avanzado"
    if puntos >= NIVELES["Intermedio"]["min_puntos"]:
        return "Intermedio"
    return "Basico"
