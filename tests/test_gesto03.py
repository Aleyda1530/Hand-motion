
from backend.ejerciciosMano.gesto03 import Gesto03

# Bases (MCP) de los dedos largos y landmarks consecutivos de cada uno.
BASES = {"índice": 5, "medio": 9, "anular": 13, "meñique": 17}
POSICION_BASE = {5: (0.40, 0.60), 9: (0.47, 0.58), 13: (0.54, 0.60), 17: (0.61, 0.62)}


def crear_landmarks(extendidos=(), intermedios=()):
    """Genera una mano de prueba con los dedos indicados extendidos.

    - Dedo extendido: MCP, PIP y punta alineados (ángulo de 180°).
    - Dedo intermedio: ángulo en la PIP de unos 140° (entre ambos umbrales).
    - Resto: dedo flexionado, con la punta regresando hacia la palma.
    """
    puntos = [[0.0, 0.0, 0.0] for _ in range(21)]
    puntos[0] = [0.50, 0.85, 0.0]  # Muñeca

    # Pulgar: la punta se aleja de la base del dedo medio al extenderse.
    puntos[1] = [0.38, 0.80, 0.0]
    puntos[2] = [0.33, 0.74, 0.0]
    puntos[3] = [0.30, 0.69, 0.0]
    puntos[4] = [0.20, 0.60, 0.0] if "pulgar" in extendidos else [0.46, 0.64, 0.0]

    for nombre, base in BASES.items():
        x, y = POSICION_BASE[base]
        puntos[base] = [x, y, 0.0]
        puntos[base + 1] = [x, y - 0.08, 0.0]  # PIP
        if nombre in extendidos:
            puntos[base + 2] = [x, y - 0.13, 0.0]
            puntos[base + 3] = [x, y - 0.17, 0.0]
        elif nombre in intermedios:
            puntos[base + 2] = [x + 0.02, y - 0.10, 0.0]
            puntos[base + 3] = [x + 0.039, y - 0.126, 0.0]
        else:
            puntos[base + 2] = [x + 0.005, y - 0.05, 0.0]
            puntos[base + 3] = [x + 0.01, y - 0.02, 0.0]

    return puntos


def extender_y_sostener(ejercicio, dedos, fotogramas=3):
    resultado = None
    for _ in range(fotogramas):
        resultado = ejercicio.evaluar(crear_landmarks(dedos))
    return resultado


def test_reconoce_ciclo_completo():
    ejercicio = Gesto03()

    # Posición inicial: mano cerrada.
    inicio = ejercicio.evaluar(crear_landmarks())
    assert inicio.estado == "IN_PROGRESS"
    assert inicio.repeticiones == 0

    # Extensión sostenida del índice.
    sostenido = extender_y_sostener(ejercicio, ["índice"])
    assert sostenido.estado == "HOLD"
    assert not sostenido.repeticion_completada

    # Regreso a la mano cerrada.
    retorno = ejercicio.evaluar(crear_landmarks())
    assert retorno.estado == "SUCCESS"
    assert retorno.repeticion_completada
    assert retorno.repeticiones == 1
    assert "índice" in retorno.mensaje


def test_cuenta_cualquier_dedo():
    ejercicio = Gesto03()
    ejercicio.evaluar(crear_landmarks())

    for dedo in ("pulgar", "índice", "medio", "anular", "meñique"):
        extender_y_sostener(ejercicio, [dedo])
        resultado = ejercicio.evaluar(crear_landmarks())
        assert resultado.repeticion_completada, dedo

    assert ejercicio.repeticiones == 5


def test_no_cuenta_si_no_se_sostiene_la_extension():
    ejercicio = Gesto03()
    ejercicio.evaluar(crear_landmarks())

    # Ejecución parcial: el dedo se extiende un solo fotograma.
    ejercicio.evaluar(crear_landmarks(["medio"]))
    resultado = ejercicio.evaluar(crear_landmarks())

    assert not resultado.repeticion_completada
    assert resultado.repeticiones == 0


def test_dos_dedos_extendidos_es_incorrecto():
    ejercicio = Gesto03()
    ejercicio.evaluar(crear_landmarks())

    resultado = ejercicio.evaluar(crear_landmarks(["índice", "medio"]))
    assert resultado.estado == "INCORRECT"

    ejercicio.evaluar(crear_landmarks())
    assert ejercicio.repeticiones == 0


def test_extender_otro_dedo_durante_el_retorno_invalida_el_intento():
    ejercicio = Gesto03()
    ejercicio.evaluar(crear_landmarks())
    extender_y_sostener(ejercicio, ["índice"])

    resultado = ejercicio.evaluar(crear_landmarks(["índice", "anular"]))
    assert resultado.estado == "INCORRECT"

    final = ejercicio.evaluar(crear_landmarks())
    assert not final.repeticion_completada
    assert final.repeticiones == 0


def test_posicion_intermedia_conserva_el_estado_del_dedo():
    ejercicio = Gesto03()
    ejercicio.evaluar(crear_landmarks())
    extender_y_sostener(ejercicio, ["índice"])

    # El índice baja solo a medias: todavía no cuenta como mano cerrada.
    transicion = ejercicio.evaluar(crear_landmarks(intermedios=["índice"]))
    assert transicion.estado == "IN_PROGRESS"
    assert not transicion.repeticion_completada

    final = ejercicio.evaluar(crear_landmarks())
    assert final.repeticiones == 1


def test_mano_incompleta_no_se_detecta_y_reinicia_el_intento():
    ejercicio = Gesto03()
    ejercicio.evaluar(crear_landmarks())
    extender_y_sostener(ejercicio, ["índice"])

    # Oclusión o mano fuera de cuadro: faltan puntos.
    assert ejercicio.evaluar([]).estado == "NOT_DETECTED"
    assert ejercicio.evaluar(crear_landmarks()[:20]).estado == "NOT_DETECTED"

    # Al volver a detectarse, la mano cerrada es solo la nueva posición inicial.
    resultado = ejercicio.evaluar(crear_landmarks())
    assert not resultado.repeticion_completada
    assert resultado.repeticiones == 0


def test_umbrales_configurables():
    ejercicio = Gesto03()

    invalido = ejercicio.evaluar(crear_landmarks(), config={"angulo_flexion": 170})
    assert invalido.estado == "INCORRECT"

    # Con un solo fotograma de sostén la repetición se completa antes.
    config = {"fotogramas_sostener": 1}
    ejercicio.evaluar(crear_landmarks(), config=config)
    ejercicio.evaluar(crear_landmarks(["meñique"]), config=config)
    resultado = ejercicio.evaluar(crear_landmarks(), config=config)
    assert resultado.repeticiones == 1


def test_reiniciar_borra_el_progreso():
    ejercicio = Gesto03()
    ejercicio.evaluar(crear_landmarks())
    extender_y_sostener(ejercicio, ["índice"])
    ejercicio.evaluar(crear_landmarks())
    assert ejercicio.repeticiones == 1

    ejercicio.reiniciar()
    assert ejercicio.repeticiones == 0
    assert ejercicio.fase == "buscar_posicion_inicial"
