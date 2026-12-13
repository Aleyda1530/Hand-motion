"""Gesto 01: abrir y cerrar la mano."""

from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio
from backend.vision.angles import calcular_angulo


class Gesto01(EjercicioBase):
    identificador = "gesto01"
    nombre = "Abrir y cerrar la mano"

    def __init__(self):
        self.posicion_anterior = None
        self.repeticiones = 0

    def reiniciar(self):
        self.posicion_anterior = None
        self.repeticiones = 0

    def evaluar(self, landmarks, calibracion=None, config=None):
        if not landmarks or len(landmarks) != 21:
            return ResultadoEjercicio(mensaje="¡No veo bien tu mano! Ponla frente a la cámara. 🖐️", repeticiones=self.repeticiones)

        # Se revisa la flexión de los cuatro dedos largos usando sus articulaciones.
        bases_dedos = (5, 9, 13, 17)
        dedos_extendidos = 0
        for base in bases_dedos:
            angulo = calcular_angulo(landmarks[base], landmarks[base + 1], landmarks[base + 2])
            if angulo >= 150:
                dedos_extendidos += 1

        mano_abierta = dedos_extendidos >= 3
        mano_cerrada = dedos_extendidos <= 1
        repeticion = False

        if mano_cerrada:
            self.posicion_anterior = "cerrada"
            mensaje = "¡Puño! ✊ Ahora abre tu mano como una flor. 🌸"
            estado = "IN_PROGRESS"
        elif mano_abierta:
            if self.posicion_anterior == "cerrada":
                self.repeticiones += 1
                repeticion = True
                estado = "SUCCESS"
                mensaje = "¡Muy bien! 🌟 ¡Otra vez! Cierra tu mano."
            else:
                estado = "IN_PROGRESS"
                mensaje = "¡Mano abierta! 🖐️ Ahora haz un puñito."
            self.posicion_anterior = "abierta"
        else:
            estado = "IN_PROGRESS"
            mensaje = "¡Abre y cierra tu mano despacito! 🐢"

        return ResultadoEjercicio(estado, mensaje, repeticion, self.repeticiones, float(dedos_extendidos))
