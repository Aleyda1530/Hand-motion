from backend.game.puntuacion import Puntuacion
from backend.game.niveles import obtener_nivel, obtener_progreso


def test_puntuacion_por_acierto():
    marcador = Puntuacion()
    assert marcador.registrar_acierto() == 10
    assert marcador.registrar_acierto() == 20
    assert marcador.aciertos == 2


def test_nivel_segun_repeticiones_acumuladas():
    # Los niveles dependen de las repeticiones acumuladas: 10, 30 y 60.
    assert obtener_nivel(0) == "Explorador"
    assert obtener_nivel(29) == "Explorador"
    assert obtener_nivel(30) == "Constante"
    assert obtener_nivel(60) == "Imparable"


def test_progreso_hacia_la_siguiente_meta():
    progreso = obtener_progreso(5)
    assert progreso["nivel"] == "Explorador"
    assert progreso["siguiente_meta"] == 10
    assert progreso["porcentaje"] == 50

    final = obtener_progreso(75)
    assert final["nivel"] == "Imparable"
    assert final["completado"] is True
    assert final["porcentaje"] == 100
