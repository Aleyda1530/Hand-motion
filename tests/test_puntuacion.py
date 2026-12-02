from backend.game.puntuacion import Puntuacion
from backend.game.niveles import obtener_nivel


def test_puntuacion_por_acierto():
    marcador = Puntuacion()
    assert marcador.registrar_acierto() == 10
    assert marcador.registrar_acierto() == 20
    assert marcador.aciertos == 2


def test_nivel_segun_puntos():
    assert obtener_nivel(0) == "Basico"
    assert obtener_nivel(50) == "Intermedio"
    assert obtener_nivel(120) == "Avanzado"
