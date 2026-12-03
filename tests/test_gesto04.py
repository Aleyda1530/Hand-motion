
from backend.ejerciciosMano.gesto04 import Gesto04

BASES = (5, 9, 13, 17)
X_BASES = (0.40, 0.47, 0.54, 0.61)  # Ancho de palma (5-17) = 0.21


def crear_landmarks(separacion_puntas, extendidos=True):
    """Genera landmarks de prueba con una separación controlada entre puntas.

    La separación relativa resultante es separacion_puntas / 0.21.
    """
    puntos = [[0.0, 0.0, 0.0] for _ in range(21)]
    puntos[0] = [0.50, 0.85, 0.0]  # Muñeca

    centro = sum(X_BASES) / len(X_BASES)
    for i, (base, x) in enumerate(zip(BASES, X_BASES)):
        puntos[base] = [x, 0.60, 0.0]  # MCP
        punta_x = centro + (i - 1.5) * separacion_puntas
        if extendidos:
            # MCP, PIP, DIP y punta alineados: dedo recto.
            for paso, fraccion in enumerate((0.4, 0.7, 1.0), start=1):
                puntos[base + paso] = [x + (punta_x - x) * fraccion, 0.60 - 0.25 * fraccion, 0.0]
        else:
            # Dedo flexionado: la punta regresa hacia la palma.
            puntos[base + 1] = [x, 0.52, 0.0]
            puntos[base + 2] = [x + 0.005, 0.55, 0.0]
            puntos[base + 3] = [x + 0.01, 0.58, 0.0]

    return puntos


JUNTOS = 0.06      # 0.29 relativo
SEPARADOS = 0.16   # 0.76 relativo
INTERMEDIO = 0.10  # 0.48 relativo


def test_reconoce_ciclo_completo():
    ejercicio = Gesto04()

    # Posición inicial: dedos juntos.
    inicio = ejercicio.evaluar(crear_landmarks(JUNTOS))
    assert inicio.repeticiones == 0
    assert inicio.metrica <= Gesto04.UMBRAL_UNION

    # Separación de los dedos.
    apertura = ejercicio.evaluar(crear_landmarks(SEPARADOS))
    assert not apertura.repeticion_completada
    assert apertura.metrica >= Gesto04.UMBRAL_SEPARACION

    # Regreso a los dedos juntos.
    retorno = ejercicio.evaluar(crear_landmarks(JUNTOS))
    assert retorno.estado == "SUCCESS"
    assert retorno.repeticion_completada
    assert retorno.repeticiones == 1


def test_separacion_parcial_no_cuenta():
    ejercicio = Gesto04()

    ejercicio.evaluar(crear_landmarks(JUNTOS))
    parcial = ejercicio.evaluar(crear_landmarks(INTERMEDIO))
    assert parcial.estado == "IN_PROGRESS"

    retorno = ejercicio.evaluar(crear_landmarks(JUNTOS))
    assert not retorno.repeticion_completada
    assert retorno.repeticiones == 0


def test_no_cuenta_repeticiones_mientras_mantiene_la_separacion():
    ejercicio = Gesto04()

    ejercicio.evaluar(crear_landmarks(JUNTOS))
    ejercicio.evaluar(crear_landmarks(SEPARADOS))
    ejercicio.evaluar(crear_landmarks(0.18))
    ejercicio.evaluar(crear_landmarks(INTERMEDIO))

    # Todavía no regresó a la posición inicial.
    assert ejercicio.repeticiones == 0

    resultado = ejercicio.evaluar(crear_landmarks(JUNTOS))
    assert resultado.repeticiones == 1


def test_debe_iniciar_con_los_dedos_juntos():
    ejercicio = Gesto04()

    # Empezar con los dedos ya separados no avanza el ejercicio.
    ejercicio.evaluar(crear_landmarks(SEPARADOS))
    resultado = ejercicio.evaluar(crear_landmarks(JUNTOS))
    assert not resultado.repeticion_completada
    assert resultado.repeticiones == 0


def test_dedos_flexionados_es_incorrecto():
    ejercicio = Gesto04()
    ejercicio.evaluar(crear_landmarks(JUNTOS))

    resultado = ejercicio.evaluar(crear_landmarks(SEPARADOS, extendidos=False))
    assert resultado.estado == "INCORRECT"
    assert resultado.repeticiones == 0


def test_mano_incompleta_no_se_detecta():
    ejercicio = Gesto04()
    ejercicio.evaluar(crear_landmarks(JUNTOS))
    ejercicio.evaluar(crear_landmarks(SEPARADOS))

    # Oclusión o mano fuera de cuadro: faltan puntos.
    assert ejercicio.evaluar([]).estado == "NOT_DETECTED"
    assert ejercicio.evaluar(crear_landmarks(JUNTOS)[:20]).estado == "NOT_DETECTED"

    # Tras perder la mano, los dedos juntos son solo la nueva posición inicial.
    resultado = ejercicio.evaluar(crear_landmarks(JUNTOS))
    assert not resultado.repeticion_completada
    assert resultado.repeticiones == 0


def test_umbrales_configurables():
    ejercicio = Gesto04()

    invalido = ejercicio.evaluar(
        crear_landmarks(JUNTOS), config={"umbral_union": 0.8, "umbral_separacion": 0.6}
    )
    assert invalido.estado == "INCORRECT"

    # Con un umbral de separación menor, la separación intermedia ya es válida.
    config = {"umbral_separacion": 0.45}
    ejercicio.evaluar(crear_landmarks(JUNTOS), config=config)
    ejercicio.evaluar(crear_landmarks(INTERMEDIO), config=config)
    resultado = ejercicio.evaluar(crear_landmarks(JUNTOS), config=config)
    assert resultado.repeticiones == 1
