"""Gesto 05: pinza pulgar–índice.

El usuario junta la punta del pulgar (landmark 4) con la punta del índice
(landmark 8) y luego vuelve a separarlas. Una repetición se cuenta cuando
completa el ciclo: abierto → pinza → abierto.
"""

from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio
from backend.vision.angles import distancia


class Gesto05(EjercicioBase):
    identificador = "gesto05"
    nombre = "Pinza pulgar–índice"

    # Distancia entre las puntas del pulgar y del índice, dividida entre el
    # ancho de la palma (landmarks 5 y 17). Así no depende de qué tan cerca
    # esté la mano de la cámara.
    UMBRAL_PINZA = 0.25      # por debajo: las puntas se están tocando
    UMBRAL_APERTURA = 0.60   # por encima: los dedos están separados

    def __init__(self):
        self.fase = "buscar_apertura"
        self.repeticiones = 0

    def reiniciar(self):
        self.fase = "buscar_apertura"
        self.repeticiones = 0

    def evaluar(self, landmarks, calibracion=None, config=None):
        # 1. Comprobar que MediaPipe haya detectado los 21 puntos.
        if not landmarks or len(landmarks) != 21:
            self.fase = "buscar_apertura"
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="No se reconocen todos los puntos de la mano.",
                repeticiones=self.repeticiones,
            )

        # 2. Medir el ancho de la palma para normalizar.
        ancho_palma = distancia(landmarks[5], landmarks[17])
        if ancho_palma <= 1e-6:
            self.fase = "buscar_apertura"
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="Ajusta la posición de la mano frente a la cámara.",
                repeticiones=self.repeticiones,
            )

        # 3. Distancia normalizada entre la punta del pulgar y la del índice.
        separacion = distancia(landmarks[4], landmarks[8]) / ancho_palma

        # 4. Umbrales configurables (si no se envían, se usan los de la clase).
        ajustes = config or {}
        try:
            umbral_pinza = float(ajustes.get("umbral_pinza", self.UMBRAL_PINZA))
            umbral_apertura = float(ajustes.get("umbral_apertura", self.UMBRAL_APERTURA))
        except (TypeError, ValueError):
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Los parámetros del ejercicio no son válidos.",
                repeticiones=self.repeticiones,
                metrica=round(separacion, 3),
            )

        if not 0 <= umbral_pinza < umbral_apertura:
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Revisa los umbrales de movimiento configurados.",
                repeticiones=self.repeticiones,
                metrica=round(separacion, 3),
            )

        repeticion = False
        estado = "IN_PROGRESS"

        # 5. Máquina de estados del ejercicio.
        if self.fase == "buscar_apertura":
            if separacion >= umbral_apertura:
                self.fase = "esperando_pinza"
                mensaje = "Posición inicial detectada. Junta las puntas del pulgar y del índice."
            else:
                mensaje = "Separa el pulgar y el índice para comenzar."

        elif self.fase == "esperando_pinza":
            if separacion <= umbral_pinza:
                self.fase = "esperando_apertura"
                mensaje = "¡Bien, pinza lograda! Ahora separa los dedos."
            else:
                mensaje = "Acerca la punta del pulgar a la punta del índice."

        elif self.fase == "esperando_apertura":
            if separacion >= umbral_apertura:
                self.repeticiones += 1
                repeticion = True
                self.fase = "esperando_pinza"
                estado = "SUCCESS"
                mensaje = "¡Repetición completada! Vuelve a hacer la pinza."
            else:
                mensaje = "Separa suavemente el pulgar del índice."

        return ResultadoEjercicio(
            estado=estado,
            mensaje=mensaje,
            repeticion_completada=repeticion,
            repeticiones=self.repeticiones,
            metrica=round(separacion, 3),
        )