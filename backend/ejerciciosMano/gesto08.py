"""Gesto 08: plantilla para agarre y liberación."""
from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio

class Gesto08(EjercicioBase):
    identificador = "gesto08"
    nombre = "Agarre y liberación"

    def evaluar(self, landmarks, calibracion=None, config=None):
        return ResultadoEjercicio("NOT_DETECTED", "Este ejercicio está en preparación.")
