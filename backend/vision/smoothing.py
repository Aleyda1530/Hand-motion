"""Filtro sencillo para suavizar una secuencia de mediciones."""

from collections import deque


class FiltroMedia:
    def __init__(self, ventana: int = 5):
        if ventana < 1:
            raise ValueError("La ventana debe ser mayor que cero.")
        self.valores = deque(maxlen=ventana)

    def actualizar(self, valor: float) -> float:
        self.valores.append(float(valor))
        return sum(self.valores) / len(self.valores)

    def reiniciar(self):
        self.valores.clear()
