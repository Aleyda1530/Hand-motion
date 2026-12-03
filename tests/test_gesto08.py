from backend.ejerciciosMano.gesto08 import Gesto08


def mano_apertura(abierta=True):
    landmarks = [[0.5, 0.5] for _ in range(21)]
    landmarks[0] = [0.5, 0.8]
    landmarks[5] = [0.35, 0.55]
    landmarks[9] = [0.45, 0.55]
    landmarks[13] = [0.55, 0.55]
    landmarks[17] = [0.65, 0.55]
    if abierta:
        for index, point in {4: (0.25, 0.35), 8: (0.35, 0.25), 12: (0.45, 0.22),
                             16: (0.55, 0.25), 20: (0.65, 0.30)}.items():
            landmarks[index] = list(point)
    else:
        for index, point in {4: (0.58, 0.55), 8: (0.38, 0.53), 12: (0.48, 0.53),
                             16: (0.58, 0.53), 20: (0.65, 0.53)}.items():
            landmarks[index] = list(point)
    return landmarks


def test_gesto08_rechaza_datos_incompletos():
    resultado = Gesto08().evaluar([[0.5, 0.5]] * 5)
    assert resultado.estado == "NOT_DETECTED"


def test_gesto08_mano_abierta_inicia_el_movimiento():
    resultado = Gesto08().evaluar(mano_apertura(abierta=True))
    assert resultado.estado == "IN_PROGRESS"
    assert resultado.repeticiones == 0


def test_gesto08_cierra_y_abre_completa_repeticion():
    ejercicio = Gesto08()
    ejercicio.evaluar(mano_apertura(abierta=True))
    resultado_agarrada = ejercicio.evaluar(mano_apertura(abierta=False))
    assert resultado_agarrada.estado == "HOLD"
    resultado = ejercicio.evaluar(mano_apertura(abierta=True))
    assert resultado.estado == "SUCCESS"
    assert resultado.repeticion_completada
    assert resultado.repeticiones == 1
