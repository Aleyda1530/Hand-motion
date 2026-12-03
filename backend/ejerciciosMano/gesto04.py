"""Gesto 04: separación y unión de dedos (abducción y aducción).

Ciclo de una repetición:
1. Posición inicial: dedos extendidos y juntos.
2. Separar los dedos entre sí.
3. Volver a juntarlos: se cuenta la repetición.

Landmarks utilizados (MediaPipe Hands):
- Puntas de los dedos largos: índice (8), medio (12), anular (16) y meñique (20).
- Ancho de la palma: distancia entre la base del índice (5) y la del meñique (17),
  usada para normalizar y no depender de la distancia a la cámara.
- Extensión de cada dedo: ángulo MCP-PIP-punta (5-6-8, 9-10-12, 13-14-16, 17-18-20).

Métrica: separación media entre puntas adyacentes (8-12, 12-16, 16-20)
dividida por el ancho de la palma. El pulgar no se evalúa; su movimiento
lateral corresponde al gesto 02.

Umbrales configurables mediante ``config``:
- ``umbral_separacion`` (0.60): separación relativa mínima con los dedos separados.
- ``umbral_union`` (0.40): separación relativa máxima con los dedos juntos.
- ``angulo_extension`` (150): ángulo mínimo para considerar un dedo extendido.

Si algún dedo largo está flexionado, el resultado es INCORRECT: con los dedos
doblados las puntas se acercan y la medición no sería válida.
"""

from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio
from backend.vision.angles import calcular_angulo, distancia

# Landmarks MCP, PIP y punta de cada dedo largo.
DEDOS_LARGOS = ((5, 6, 8), (9, 10, 12), (13, 14, 16), (17, 18, 20))
PUNTAS = (8, 12, 16, 20)


class Gesto04(EjercicioBase):
    identificador = "gesto04"
    nombre = "Separación y unión de dedos"

    # Umbrales iniciales de separación relativa respecto al ancho de la palma.
    UMBRAL_SEPARACION = 0.60
    UMBRAL_UNION = 0.40
    ANGULO_EXTENSION = 150.0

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
                repeticiones=self.repeticiones,
            )

        ancho_palma = distancia(landmarks[5], landmarks[17])
        if ancho_palma <= 1e-6:
            self.fase = "buscar_posicion_inicial"
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="Ajusta la posición de la mano frente a la cámara.",
                repeticiones=self.repeticiones,
            )

        # Separación media entre puntas adyacentes, normalizada con la palma.
        distancias = [distancia(landmarks[a], landmarks[b]) for a, b in zip(PUNTAS, PUNTAS[1:])]
        separacion = sum(distancias) / len(distancias) / ancho_palma

        # Permitir modificar los umbrales sin cambiar la lógica del ejercicio.
        ajustes = config or {}
        try:
            umbral_separacion = float(ajustes.get("umbral_separacion", self.UMBRAL_SEPARACION))
            umbral_union = float(ajustes.get("umbral_union", self.UMBRAL_UNION))
            angulo_extension = float(ajustes.get("angulo_extension", self.ANGULO_EXTENSION))
        except (TypeError, ValueError):
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Los parámetros del ejercicio no son válidos.",
                repeticiones=self.repeticiones,
                metrica=round(separacion, 3),
            )

        if not 0 <= umbral_union < umbral_separacion or not 0 <= angulo_extension <= 180:
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Revisa los umbrales de movimiento configurados.",
                repeticiones=self.repeticiones,
                metrica=round(separacion, 3),
            )

        # Los dedos deben permanecer extendidos durante todo el ejercicio.
        dedos_extendidos = all(
            calcular_angulo(landmarks[mcp], landmarks[pip], landmarks[punta]) >= angulo_extension
            for mcp, pip, punta in DEDOS_LARGOS
        )
        if not dedos_extendidos:
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="Mantén los dedos estirados mientras los separas y los juntas.",
                repeticiones=self.repeticiones,
                metrica=round(separacion, 3),
            )

        repeticion = False
        estado = "IN_PROGRESS"

        # Fase 1: encontrar los dedos juntos como posición inicial.
        if self.fase == "buscar_posicion_inicial":
            if separacion <= umbral_union:
                self.fase = "esperando_separacion"
                mensaje = "Posición inicial detectada. Separa los dedos entre sí."
            else:
                mensaje = "Junta los dedos estirados para iniciar."

        # Fase 2: detectar la separación de los dedos.
        elif self.fase == "esperando_separacion":
            if separacion >= umbral_separacion:
                self.fase = "esperando_union"
                mensaje = "¡Bien! Ahora vuelve a juntar los dedos."
            else:
                mensaje = "Separa un poco más los dedos, sin forzar."

        # Fase 3: detectar el regreso a los dedos juntos.
        elif self.fase == "esperando_union":
            if separacion <= umbral_union:
                self.repeticiones += 1
                repeticion = True
                self.fase = "esperando_separacion"
                estado = "SUCCESS"
                mensaje = "¡Repetición completada! Vuelve a separar los dedos."
            else:
                mensaje = "Junta suavemente los dedos."

        return ResultadoEjercicio(
            estado=estado,
            mensaje=mensaje,
            repeticion_completada=repeticion,
            repeticiones=self.repeticiones,
            metrica=round(separacion, 3),
        )
