
from backend.ejerciciosMano.gesto02 import Gesto02


def crear_landmarks(separacion_pulgar):
    """Genera landmarks de prueba con una separación controlada."""
    puntos = [[0.0, 0.0, 0.0] for _ in range(21)]

    # Referencias para calcular la separación normalizada.
    puntos[5] = [0.0, 0.0, 0.0]   # Base del índice
    puntos[17] = [1.0, 0.0, 0.0]  # Base del meñique
    puntos[4] = [separacion_pulgar, 0.0, 0.0]  # Punta del pulgar

    return puntos


def test_reconoce_ciclo_completo():
    ejercicio = Gesto02()

    # Posición inicial: pulgar cerca de la base del índice.
    inicio = ejercicio.evaluar(crear_landmarks(0.50))
    assert inicio.repeticiones == 0

    # Abducción: el pulgar se separa.
    apertura = ejercicio.evaluar(crear_landmarks(0.90))
    assert not apertura.repeticion_completada
    assert apertura.repeticiones == 0

    # Aducción: el pulgar regresa.
    retorno = ejercicio.evaluar(crear_landmarks(0.50))
    assert retorno.estado == "SUCCESS"
    assert retorno.repeticion_completada
    assert retorno.repeticiones == 1


def test_no_cuenta_repeticiones_mientras_mantiene_la_abduccion():
    ejercicio = Gesto02()

    ejercicio.evaluar(crear_landmarks(0.50))
    ejercicio.evaluar(crear_landmarks(0.90))
    ejercicio.evaluar(crear_landmarks(0.95))
    ejercicio.evaluar(crear_landmarks(0.90))

    # Todavía no regresó a la posición inicial.
    assert ejercicio.repeticiones == 0

    resultado = ejercicio.evaluar(crear_landmarks(0.50))

    assert resultado.repeticiones == 1
    assert resultado.repeticion_completada
