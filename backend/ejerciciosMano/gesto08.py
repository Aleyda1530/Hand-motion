"""Gesto 08: agarre y liberación.

Landmarks utilizados:
- 0: muñeca.
- 5, 9, 13 y 17: nudillos MCP.
- 4, 8, 12, 16 y 20: puntas de los dedos.

Umbrales configurables: ``limite_agarrado`` y ``limite_abierto``.
"""

from backend.vision.angles import distancia
from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio


class Gesto08(EjercicioBase):
    identificador = "gesto08"
    nombre = "Agarre y liberación"

    def __init__(self):
        self.repeticiones = 0
        self.estado_apertura = None

    def reiniciar(self):
        self.repeticiones = 0
        self.estado_apertura = None

    def evaluar(self, landmarks, calibracion=None, config=None):
        if not landmarks or len(landmarks) != 21:
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="No se reconocen todos los puntos de la mano.",
                repeticiones=self.repeticiones,
            )

        indices = (0, 4, 5, 8, 9, 12, 13, 16, 17, 20)
        if any(index >= len(landmarks) for index in indices):
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="Mantén visibles el pulgar y los cuatro dedos.",
                repeticiones=self.repeticiones,
            )
        if any(len(landmarks[index]) > 3 and float(landmarks[index][3]) < 0.5 for index in indices):
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="Mantén visibles el pulgar y los cuatro dedos.",
                repeticiones=self.repeticiones,
            )

        ancho_palma = distancia(landmarks[5], landmarks[17])
        if ancho_palma <= 1e-6:
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="Ajusta la posición de la mano.",
                repeticiones=self.repeticiones,
            )

        pares = ((8, 5), (12, 9), (16, 13), (20, 17))
        razones = [
            distancia(landmarks[punta], landmarks[mcp]) / ancho_palma
            for punta, mcp in pares
        ]
        separacion_pulgar = distancia(landmarks[4], landmarks[17]) / ancho_palma
        apertura = sum(razones) / len(razones) + separacion_pulgar * 0.25

        config = config or {}
        limite_agarrado = float(config.get("limite_agarrado", 0.72))
        limite_abierto = float(config.get("limite_abierto", 1.05))

        repeticion = False
        if apertura <= limite_agarrado:
            estado_apertura = "agarrada"
            estado = "HOLD"
            mensaje = "Agarre detectado. Mantén suavemente y después abre la mano."
        elif apertura >= limite_abierto:
            if self.estado_apertura == "agarrada":
                self.repeticiones += 1
                repeticion = True
                estado = "SUCCESS"
                mensaje = "¡Repetición completada! Relájate y vuelve a agarrar."
            else:
                estado = "IN_PROGRESS"
                mensaje = "Mano abierta. Cierra los dedos para simular el agarre."
            estado_apertura = "abierta"
        else:
            estado_apertura = "transicion"
            estado = "IN_PROGRESS"
            mensaje = "Continúa el movimiento con suavidad."

        self.estado_apertura = estado_apertura
        return ResultadoEjercicio(
            estado,
            mensaje,
            repeticion,
            self.repeticiones,
            round(apertura, 3),
        )
