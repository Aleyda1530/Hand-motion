from backend.ejerciciosMano.gesto07 import Gesto07


def mano_muneca(inclinacion_x=0.0, y_muneca=0.0):
    landmarks = [[0.0, 0.0] for _ in range(21)]
    landmarks[0] = [0.5, 0.8]
    landmarks[5] = [0.35, y_muneca]
    landmarks[9] = [0.5 + inclinacion_x, y_muneca]
    landmarks[17] = [0.65, y_muneca]
    return landmarks


def test_gesto07_rechaza_landmarks_incompletos():
    resultado = Gesto07().evaluar([[0.5, 0.5]] * 3)
    assert resultado.estado == "NOT_DETECTED"


def test_gesto07_mantiene_estado_neutro():
    ejercicio = Gesto07()
    resultado = ejercicio.evaluar(mano_muneca(inclinacion_x=0.0, y_muneca=0.4))
    assert resultado.estado == "IN_PROGRESS"
    assert resultado.repeticiones == 0


def test_gesto07_detecta_alternancia_y_suma_repeticion():
    ejercicio = Gesto07()
    ejercicio.evaluar(mano_muneca(inclinacion_x=0.0, y_muneca=0.4))
    ejercicio.evaluar(mano_muneca(inclinacion_x=0.25, y_muneca=0.4))
    resultado = ejercicio.evaluar(mano_muneca(inclinacion_x=-0.25, y_muneca=0.4))
    assert resultado.estado == "SUCCESS"
    assert resultado.repeticion_completada
    assert resultado.repeticiones == 1
