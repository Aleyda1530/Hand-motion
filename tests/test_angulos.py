from backend.vision.angles import calcular_angulo, distancia


def test_angulo_recto():
    assert calcular_angulo((1, 0), (0, 0), (0, 1)) == 90.0


def test_distancia():
    assert distancia((0, 0), (3, 4)) == 5.0
