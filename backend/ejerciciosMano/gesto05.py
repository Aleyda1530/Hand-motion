"""Gesto 05: plantilla para pinza pulgar–índice."""
from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio

class Gesto05(EjercicioBase):
    identificador = "gesto05"
    nombre = "Pinza pulgar–índice"

    def evaluar(self, landmarks, calibracion=None, config=None):
        return ResultadoEjercicio("NOT_DETECTED", "Este ejercicio está en preparación.")
