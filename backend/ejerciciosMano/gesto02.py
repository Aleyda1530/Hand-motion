
"""Gesto 02: abducción y aducción lateral del pulgar."""

from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio
from backend.vision.angles import distancia


class Gesto02(EjercicioBase):
    identificador = "gesto02"
    nombre = "Abducción y aducción del pulgar"

    # Umbrales iniciales de separación relativa respecto al ancho de la palma.
    UMBRAL_ABDUCCION = 0.80
    UMBRAL_RETORNO = 0.60

    def __init__(self):
        self.fase = "buscar_posicion_inicial"
        self.repeticiones = 0

    def reiniciar(self):
        self.fase = "buscar_posicion_inicial"
        self.repeticiones = 0

    def evaluar(self, landmarks, calibracion=None, config=None):
        # Comprobar que se hayan detectado los 21 puntos de la mano.
        if not landmarks or len(landmarks) != 21:
            self.fase = "buscar_posicion_inicial"
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="No se reconocen todos los puntos de la mano.",
                repeticiones=self.repeticiones
            )

        # Normalizar la separación del pulgar usando el ancho de la palma.
        ancho_palma = distancia(landmarks[5], landmarks[17])

        if ancho_palma <= 1e-6:
            self.fase = "buscar_posicion_inicial"
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="Ajusta la posición de la mano frente a la cámara.",
                repeticiones=self.repeticiones
            )

        separacion = distancia(landmarks[4], landmarks[5]) / ancho_palma

        # Permitir modificar los umbrales sin cambiar la lógica del ejercicio.
        ajustes = config or {}

        try:
            umbral_abduccion = float(
                ajustes.get("umbral_abduccion", self.UMBRAL_ABDUCCION)
            )
            umbral_retorno = float(
                ajustes.get("umbral_retorno", self.UMBRAL_RETORNO)
            )
        except (TypeError, ValueError):
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Los parámetros del ejercicio no son válidos.",
                repeticiones=self.repeticiones,
                metrica=round(separacion, 3)
            )

        if not 0 <= umbral_retorno < umbral_abduccion:
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Revisa los umbrales de movimiento configurados.",
                repeticiones=self.repeticiones,
                metrica=round(separacion, 3)
            )

        repeticion = False
        estado = "IN_PROGRESS"

        # Fase 1: encontrar la posición inicial del pulgar.
        if self.fase == "buscar_posicion_inicial":
            if separacion <= umbral_retorno:
                self.fase = "esperando_abduccion"
                mensaje = "Posición inicial detectada. Separa lateralmente el pulgar."
            else:
                mensaje = "Acerca el pulgar hacia la base del índice para iniciar."

        # Fase 2: detectar la separación lateral del pulgar.
        elif self.fase == "esperando_abduccion":
            if separacion >= umbral_abduccion:
                self.fase = "esperando_retorno"
                mensaje = "¡Bien! Ahora acerca suavemente el pulgar a su posición inicial."
            else:
                mensaje = "Separa lateralmente el pulgar de la palma."

        # Fase 3: detectar el regreso a la posición inicial.
        elif self.fase == "esperando_retorno":
            if separacion <= umbral_retorno:
                self.repeticiones += 1
                repeticion = True
                self.fase = "esperando_abduccion"
                estado = "SUCCESS"
                mensaje = "¡Repetición completada! Vuelve a separar el pulgar."
            else:
                mensaje = "Regresa suavemente el pulgar hacia la palma."

        return ResultadoEjercicio(
            estado=estado,
            mensaje=mensaje,
            repeticion_completada=repeticion,
            repeticiones=self.repeticiones,
            metrica=round(separacion, 3)
        )

