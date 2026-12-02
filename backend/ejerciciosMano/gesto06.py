"""Gesto 06: plantilla para flexión y extensión de dedos."""
from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio

class Gesto06(EjercicioBase):
    identificador = "gesto06"
    nombre = "Flexión y extensión de dedos"

    def evaluar(self, landmarks, calibracion=None, config=None):
        return ResultadoEjercicio("NOT_DETECTED", "Este ejercicio está en preparación.")
