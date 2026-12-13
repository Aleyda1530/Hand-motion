
"""Configuración de niveles y metas acumulativas de Hand Motion."""

METAS_REPETICIONES = (10, 30, 60)

NIVELES = {
    "Explorador": {
        "numero": 1,
        "meta_repeticiones": 10,
    },
    "Constante": {
        "numero": 2,
        "meta_repeticiones": 30,
    },
    "Imparable": {
        "numero": 3,
        "meta_repeticiones": 60,
    },
}


def obtener_nivel(repeticiones: int) -> str:
    """Determina el nivel alcanzado según las repeticiones acumuladas."""

    if repeticiones >= METAS_REPETICIONES[2]:
        return "Imparable"

    if repeticiones >= METAS_REPETICIONES[1]:
        return "Constante"

    return "Explorador"



def obtener_progreso(repeticiones: int) -> dict:
    """Devuelve el nivel y el avance hacia la siguiente meta."""

    repeticiones = max(0, int(repeticiones))
    nivel = obtener_nivel(repeticiones)
    datos_nivel = NIVELES[nivel]

    if repeticiones >= METAS_REPETICIONES[2]:
        porcentaje = 100
        siguiente_meta = None
        completado = True

    elif repeticiones >= METAS_REPETICIONES[1]:
        siguiente_meta = METAS_REPETICIONES[2]
        porcentaje = round(
            (repeticiones - METAS_REPETICIONES[1])
            / (METAS_REPETICIONES[2] - METAS_REPETICIONES[1]) * 100
        )
        completado = False

    elif repeticiones >= METAS_REPETICIONES[0]:
        siguiente_meta = METAS_REPETICIONES[1]
        porcentaje = round(
            (repeticiones - METAS_REPETICIONES[0])
            / (METAS_REPETICIONES[1] - METAS_REPETICIONES[0]) * 100
        )
        completado = False

    else:
        siguiente_meta = METAS_REPETICIONES[0]
        porcentaje = round(
            repeticiones / METAS_REPETICIONES[0] * 100
        )
        completado = False

    return {
        "nivel": nivel,
        "numero_nivel": datos_nivel["numero"],
        "repeticiones": repeticiones,
        "meta_actual": siguiente_meta if siguiente_meta else 60,
        "siguiente_meta": siguiente_meta,
        "porcentaje": porcentaje,
        "completado": completado,
    }

