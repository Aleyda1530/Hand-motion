"""Gesto 06: flexión y extensión de dedos.

A diferencia del gesto 01 (que solo cuenta cuántos dedos están abiertos),
este ejercicio mide el ÁNGULO promedio de flexión de los cuatro dedos largos
(índice, medio, anular y meñique) en su articulación media (PIP) y registra
el rango de movimiento alcanzado en cada repetición.

Ciclo de una repetición: dedos extendidos → dedos flexionados → extendidos.
"""

from time import monotonic

from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio
from backend.vision.angles import calcular_angulo


class Gesto06(EjercicioBase):
    identificador = "gesto06"
    nombre = "Flexión y extensión de dedos"

    # Landmarks de cada dedo: (base MCP, articulación media PIP, punta).
    DEDOS = ((5, 6, 8), (9, 10, 12), (13, 14, 16), (17, 18, 20))

    # Ángulo en la articulación media: ~180° = dedo recto; menor = más doblado.
    UMBRAL_EXTENSION = 160.0   # por encima: dedos extendidos
    UMBRAL_FLEXION = 110.0     # por debajo: dedos flexionados

    # Segundos que se mantiene visible el mensaje de repetición completada.
    DURACION_MENSAJE = 2.0

    def __init__(self):
        self.fase = "buscar_extension"
        self.repeticiones = 0
        self.angulo_minimo = 180.0   # flexión máxima de la repetición actual
        self.mensaje_exito = ""
        self.mostrar_exito_hasta = 0.0

    def reiniciar(self):
        self.fase = "buscar_extension"
        self.repeticiones = 0
        self.angulo_minimo = 180.0
        self.mensaje_exito = ""
        self.mostrar_exito_hasta = 0.0

    def angulo_promedio(self, landmarks):
        """Promedio del ángulo MCP–PIP–punta de los cuatro dedos largos."""
        angulos = [
            calcular_angulo(landmarks[base], landmarks[medio], landmarks[punta])
            for base, medio, punta in self.DEDOS
        ]
        return sum(angulos) / len(angulos)

    def evaluar(self, landmarks, calibracion=None, config=None):
        # 1. Comprobar que MediaPipe haya detectado los 21 puntos.
        if not landmarks or len(landmarks) != 21:
            self.fase = "buscar_extension"
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="No se reconocen todos los puntos de la mano.",
                repeticiones=self.repeticiones,
            )

        # 2. Ángulo promedio de flexión de los dedos.
        angulo = self.angulo_promedio(landmarks)

        # 3. Umbrales configurables (si no se envían, se usan los de la clase).
        ajustes = config or {}
        try:
            umbral_extension = float(ajustes.get("umbral_extension", self.UMBRAL_EXTENSION))
            umbral_flexion = float(ajustes.get("umbral_flexion", self.UMBRAL_FLEXION))
        except (TypeError, ValueError):
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Los parámetros del ejercicio no son válidos.",
                repeticiones=self.repeticiones,
                metrica=round(angulo, 1),
            )

        if not 0 <= umbral_flexion < umbral_extension <= 180:
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Revisa los umbrales de movimiento configurados.",
                repeticiones=self.repeticiones,
                metrica=round(angulo, 1),
            )

        repeticion = False
        estado = "IN_PROGRESS"

        # 4. Máquina de estados del ejercicio.
        if self.fase == "buscar_extension":
            if angulo >= umbral_extension:
                self.fase = "esperando_flexion"
                self.angulo_minimo = angulo
                mensaje = "Dedos extendidos. Ahora dóblalos lentamente."
            else:
                mensaje = "Estira los dedos para comenzar."

        elif self.fase == "esperando_flexion":
            self.angulo_minimo = min(self.angulo_minimo, angulo)
            if angulo <= umbral_flexion:
                self.fase = "esperando_extension"
                mensaje = "¡Bien! Ahora estira los dedos de nuevo."
            elif monotonic() < self.mostrar_exito_hasta:
                # Mantener visible el último logro unos segundos.
                mensaje = self.mensaje_exito
            else:
                mensaje = "Dobla un poco más los dedos, sin forzar."

        elif self.fase == "esperando_extension":
            self.angulo_minimo = min(self.angulo_minimo, angulo)
            if angulo >= umbral_extension:
                self.repeticiones += 1
                repeticion = True
                estado = "SUCCESS"
                rango = 180 - self.angulo_minimo
                mensaje = f"¡Repetición completada! Rango alcanzado: {rango:.0f}°."
                self.mensaje_exito = mensaje
                self.mostrar_exito_hasta = monotonic() + self.DURACION_MENSAJE
                self.fase = "esperando_flexion"
                self.angulo_minimo = angulo
            else:
                mensaje = "Estira los dedos por completo."

        return ResultadoEjercicio(
            estado=estado,
            mensaje=mensaje,
            repeticion_completada=repeticion,
            repeticiones=self.repeticiones,
            metrica=round(angulo, 1),
        )