"""Gesto 04: plantilla para separación y unión de dedos."""
from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio

class Gesto04(EjercicioBase):
    identificador = "gesto04"
    nombre = "Separación y unión de dedos"

    def evaluar(self, landmarks, calibracion=None, config=None):
        return ResultadoEjercicio("NOT_DETECTED", "Este ejercicio está en preparación.")
