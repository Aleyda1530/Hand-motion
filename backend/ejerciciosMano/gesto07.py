"""Gesto 07: plantilla para flexión y extensión de muñeca."""
from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio

class Gesto07(EjercicioBase):
    identificador = "gesto07"
    nombre = "Flexión y extensión de muñeca"

    def evaluar(self, landmarks, calibracion=None, config=None):
        return ResultadoEjercicio("NOT_DETECTED", "Este ejercicio está en preparación.")
