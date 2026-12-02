"""Gesto 02: oposición del pulgar con la punta del índice."""

from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio
from backend.vision.angles import distancia


class Gesto02(EjercicioBase):
    identificador = "gesto02"
    nombre = "Oposición del pulgar"

    def __init__(self):
        self.contacto_anterior = False
        self.repeticiones = 0

    def reiniciar(self):
        self.contacto_anterior = False
        self.repeticiones = 0

    def evaluar(self, landmarks, calibracion=None, config=None):
        if not landmarks or len(landmarks) != 21:
            return ResultadoEjercicio(mensaje="No se reconocen todos los puntos de la mano.", repeticiones=self.repeticiones)

        # Se normaliza la separación pulgar–índice usando el ancho de la palma.
        ancho_palma = distancia(landmarks[5], landmarks[17])
        if ancho_palma <= 1e-6:
            return ResultadoEjercicio(mensaje="Ajusta la posición de la mano.", repeticiones=self.repeticiones)

        separacion = distancia(landmarks[4], landmarks[8]) / ancho_palma
        limite = float((config or {}).get("limite_contacto", 0.35))
        hay_contacto = separacion <= limite
        repeticion = hay_contacto and not self.contacto_anterior
        if repeticion:
            self.repeticiones += 1

        self.contacto_anterior = hay_contacto
        if hay_contacto:
            estado = "SUCCESS" if repeticion else "HOLD"
            mensaje = "¡Buen contacto! Separa suavemente y repite." if repeticion else "Mantén el contacto sin apretar."
        else:
            estado = "IN_PROGRESS"
            mensaje = "Acerca la punta del pulgar a la del índice."

        return ResultadoEjercicio(estado, mensaje, repeticion, self.repeticiones, round(separacion, 3))
