"""Cálculos geométricos sobre puntos de referencia de la mano."""

from math import acos, degrees, hypot


def distancia(punto_a, punto_b) -> float:
    """Distancia euclidiana 2D entre dos landmarks (x, y, ...)."""
    return hypot(float(punto_a[0]) - float(punto_b[0]), float(punto_a[1]) - float(punto_b[1]))


def calcular_angulo(punto_a, punto_b, punto_c) -> float:
    """Ángulo ABC en grados. Devuelve 0 si los vectores no tienen longitud."""
    vector_a = (float(punto_a[0]) - float(punto_b[0]), float(punto_a[1]) - float(punto_b[1]))
    vector_c = (float(punto_c[0]) - float(punto_b[0]), float(punto_c[1]) - float(punto_b[1]))
    modulo_a = hypot(*vector_a)
    modulo_c = hypot(*vector_c)
    if modulo_a == 0 or modulo_c == 0:
        return 0.0

    producto = vector_a[0] * vector_c[0] + vector_a[1] * vector_c[1]
    coseno = max(-1.0, min(1.0, producto / (modulo_a * modulo_c)))
    return degrees(acos(coseno))
