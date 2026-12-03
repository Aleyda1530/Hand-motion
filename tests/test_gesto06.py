from math import cos, radians, sin

from backend.ejerciciosMano.gesto06 import Gesto06


def crear_landmarks(angulo_dedos):
    """Genera una mano de prueba con los 4 dedos doblados al ángulo indicado."""
    puntos = [[0.0, 0.0, 0.0] for _ in range(21)]
    for base in (5, 9, 13, 17):
        x = base / 10
        puntos[base] = [x, 1.0, 0.0]          # MCP
        puntos[base + 1] = [x, 0.5, 0.0]      # PIP
        # La punta forma el ángulo pedido con el segmento MCP–PIP.
        giro = radians(180 - angulo_dedos)
        punta = [x + 0.5 * sin(giro), 0.5 - 0.5 * cos(giro), 0.0]
        puntos[base + 2] = punta              # DIP (no se usa en el cálculo)
        puntos[base + 3] = punta              # Punta del dedo
    return puntos


def test_angulo_promedio():
    gesto = Gesto06()
    assert round(gesto.angulo_promedio(crear_landmarks(170))) == 170
    assert round(gesto.angulo_promedio(crear_landmarks(90))) == 90


def test_reconoce_ciclo_completo():
    gesto = Gesto06()
    gesto.evaluar(crear_landmarks(175))              # extendidos
    gesto.evaluar(crear_landmarks(90))               # flexionados
    resultado = gesto.evaluar(crear_landmarks(175))  # extendidos otra vez

    assert resultado.repeticion_completada
    assert resultado.repeticiones == 1
    assert "90°" in resultado.mensaje  # rango alcanzado = 180 - 90


def test_flexion_insuficiente_no_cuenta():
    gesto = Gesto06()
    gesto.evaluar(crear_landmarks(175))
    gesto.evaluar(crear_landmarks(140))   # no llega al umbral de flexión
    resultado = gesto.evaluar(crear_landmarks(175))

    assert resultado.repeticiones == 0


def test_mensaje_de_exito_se_mantiene_visible():
    gesto = Gesto06()
    gesto.evaluar(crear_landmarks(175))
    gesto.evaluar(crear_landmarks(90))
    gesto.evaluar(crear_landmarks(175))              # repetición completada
    siguiente = gesto.evaluar(crear_landmarks(175))  # fotograma siguiente

    assert "Rango alcanzado" in siguiente.mensaje