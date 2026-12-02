"""Gesto 03: plantilla para extensión individual de dedos."""
from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio

class Gesto03(EjercicioBase):
    identificador = "gesto03"
    nombre = "Extensión individual de dedos"

    def evaluar(self, landmarks, calibracion=None, config=None):
        return ResultadoEjercicio("NOT_DETECTED", "Este ejercicio está en preparación.")
