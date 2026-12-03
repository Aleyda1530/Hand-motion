from backend.ejerciciosMano.gesto05 import Gesto05


def crear_landmarks(separacion_puntas):
    """Genera landmarks de prueba con una distancia controlada entre las puntas."""
    puntos = [[0.0, 0.0, 0.0] for _ in range(21)]
    puntos[5] = [0.0, 0.0, 0.0]    # Base del índice
    puntos[17] = [1.0, 0.0, 0.0]   # Base del meñique (ancho de palma = 1)
    puntos[4] = [0.0, 1.0, 0.0]    # Punta del pulgar
    puntos[8] = [separacion_puntas, 1.0, 0.0]  # Punta del índice
    return puntos


def test_reconoce_ciclo_completo():
    gesto = Gesto05()
    gesto.evaluar(crear_landmarks(0.8))             # abierto: posición inicial
    gesto.evaluar(crear_landmarks(0.1))             # pinza
    resultado = gesto.evaluar(crear_landmarks(0.8))  # abierto otra vez

    assert resultado.repeticion_completada
    assert resultado.repeticiones == 1
    assert resultado.estado == "SUCCESS"


def test_no_cuenta_si_mantiene_la_pinza():
    gesto = Gesto05()
    gesto.evaluar(crear_landmarks(0.8))
    for _ in range(5):
        resultado = gesto.evaluar(crear_landmarks(0.1))

    assert resultado.repeticiones == 0


def test_sin_mano_detectada():
    resultado = Gesto05().evaluar([])
    assert resultado.estado == "NOT_DETECTED"