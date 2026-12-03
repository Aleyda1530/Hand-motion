"""Gesto 07: flexión y extensión de muñeca.

Landmarks utilizados:
- 0: muñeca.
- 5, 9 y 17: referencias de la palma y los nudillos.

El ángulo se obtiene entre la línea muñeca–nudillo medio y una línea vertical
base. La calibración puede aportar ``angulo_base``; en caso contrario se usa
el eje vertical. Umbrales configurables: ``umbral_flexion``,
``umbral_extension``, ``tolerancia_neutra`` y ``desplazamiento_maximo``.
"""

from math import atan2, degrees, hypot

from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio


class Gesto07(EjercicioBase):
    identificador = "gesto07"
    nombre = "Flexión y extensión de muñeca"

    def __init__(self):
        self.repeticiones = 0
        self.posicion_anterior = None
        self.posicion_muneca = None
    def reiniciar(self):
        self.repeticiones = 0
        self.posicion_anterior = None
        self.posicion_muneca = None

    @staticmethod
    def _visible(punto):
        if len(punto) > 3:
            return float(punto[3]) >= 0.5
        return True

    def evaluar(self, landmarks, calibracion=None, config=None):
        if not landmarks or len(landmarks) != 21:
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="No se reconocen todos los puntos de la mano.",
                repeticiones=self.repeticiones,
            )

        indices = (0, 5, 9, 17)
        if any(index >= len(landmarks) or not self._visible(landmarks[index]) for index in indices):
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="Mantén visible la muñeca y los nudillos.",
                repeticiones=self.repeticiones,
            )

        config = config or {}
        umbral_flexion = float(config.get("umbral_flexion", 18.0))
        umbral_extension = float(config.get("umbral_extension", 18.0))
        tolerancia_neutra = float(config.get("tolerancia_neutra", 8.0))
        desplazamiento_maximo = float(config.get("desplazamiento_maximo", 0.055))

        muneca = landmarks[0]
        nudillo_medio = landmarks[9]
        desplazamiento = 0.0
        if self.posicion_muneca is not None:
            desplazamiento = hypot(
                float(muneca[0]) - self.posicion_muneca[0],
                float(muneca[1]) - self.posicion_muneca[1],
            )
        self.posicion_muneca = (float(muneca[0]), float(muneca[1]))

        if desplazamiento > desplazamiento_maximo:
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Mantén el antebrazo estable y realiza solo el giro de la muñeca.",
                repeticiones=self.repeticiones,
                metrica=round(desplazamiento, 3),
            )

        vector_x = float(nudillo_medio[0]) - float(muneca[0])
        vector_y = float(nudillo_medio[1]) - float(muneca[1])
        longitud = hypot(vector_x, vector_y)
        if longitud <= 1e-6:
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="Ajusta la posición de la mano.",
                repeticiones=self.repeticiones,
            )

        angulo_base = float((calibracion or {}).get("angulo_base", 0.0))
        angulo_actual = degrees(atan2(vector_x, -vector_y))
        inclinacion = angulo_actual - angulo_base

        repeticion = False
        posicion = "neutra"
        if inclinacion <= -umbral_extension:
            posicion = "extension"
        elif inclinacion >= umbral_flexion:
            posicion = "flexion"
        elif abs(inclinacion) <= tolerancia_neutra:
            posicion = "neutra"

        if posicion in ("flexion", "extension"):
            if self.posicion_anterior == "neutra" or self.posicion_anterior is None:
                estado = "IN_PROGRESS"
                mensaje = "Sostén suavemente el movimiento alcanzado."
            elif posicion == "flexion" and self.posicion_anterior == "extension":
                self.repeticiones += 1
                repeticion = True
                estado = "SUCCESS"
                mensaje = "¡Repetición completada! Regresa a la posición inicial."
            elif posicion == "extension" and self.posicion_anterior == "flexion":
                self.repeticiones += 1
                repeticion = True
                estado = "SUCCESS"
                mensaje = "¡Repetición completada! Regresa a la posición inicial."
            else:
                estado = "HOLD"
                mensaje = "Mantén la muñeca dentro del rango cómodo."
        else:
            estado = "IN_PROGRESS"
            mensaje = "Lleva la muñeca hacia delante y después hacia atrás."

        self.posicion_anterior = posicion
        return ResultadoEjercicio(
            estado,
            mensaje,
            repeticion,
            self.repeticiones,
            round(inclinacion, 1),
        )
