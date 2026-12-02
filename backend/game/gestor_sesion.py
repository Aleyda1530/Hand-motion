"""Datos temporales de una sesión de juego."""

from dataclasses import dataclass, field
from time import time


@dataclass
class SesionJuego:
    alias: str
    ejercicio_id: str
    puntos: int = 0
    repeticiones: int = 0
    intentos: int = 0
    inicio: float = field(default_factory=time)

    @property
    def duracion_segundos(self) -> int:
        return max(0, int(time() - self.inicio))

    def registrar_repeticion(self, puntos_por_repeticion: int = 10):
        self.repeticiones += 1
        self.puntos += puntos_por_repeticion
