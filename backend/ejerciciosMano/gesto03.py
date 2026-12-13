"""Gesto 03: extensión individual de dedos.

Ciclo de una repetición:
1. Posición inicial: todos los dedos flexionados (mano cerrada, sin apretar).
2. Extender un solo dedo, cualquiera de los cinco, manteniendo los demás
   flexionados durante algunos fotogramas.
3. Volver a flexionar ese dedo hasta la posición inicial: se cuenta la repetición.

Si durante el intento se extiende más de un dedo, el intento se marca como
INCORRECT y no se cuenta.

Landmarks utilizados (MediaPipe Hands):
- Dedos largos: ángulo en la articulación PIP formado por MCP-PIP-punta
  (índice 5-6-8, medio 9-10-12, anular 13-14-16, meñique 17-18-20).
  Un ángulo cercano a 180° indica dedo extendido.
- Pulgar: distancia de la punta (4) a la base del dedo medio (9),
  normalizada con el ancho de la palma (5-17). Se usa distancia porque
  el ángulo del pulgar cambia poco entre flexión y extensión.

Umbrales configurables mediante ``config``:
- ``angulo_extension`` (160): ángulo mínimo para considerar un dedo extendido.
- ``angulo_flexion`` (120): ángulo máximo para considerar un dedo flexionado.
- ``pulgar_extension`` (1.0): separación relativa mínima del pulgar extendido.
- ``pulgar_flexion`` (0.7): separación relativa máxima del pulgar flexionado.
- ``fotogramas_sostener`` (3): fotogramas seguidos con el dedo extendido
  (unos 0,5 s con el envío actual de fotogramas cada 180 ms).

Entre el umbral de flexión y el de extensión cada dedo conserva su
clasificación anterior (histéresis), para evitar parpadeos en la detección.
"""

from backend.ejerciciosMano.base_ejercicio import EjercicioBase, ResultadoEjercicio
from backend.vision.angles import calcular_angulo, distancia

# Landmarks MCP, PIP y punta de cada dedo largo.
DEDOS_LARGOS = {
    "índice": (5, 6, 8),
    "medio": (9, 10, 12),
    "anular": (13, 14, 16),
    "meñique": (17, 18, 20),
}
NOMBRES_DEDOS = ("pulgar", *DEDOS_LARGOS)


class Gesto03(EjercicioBase):
    identificador = "gesto03"
    nombre = "Extensión individual de dedos"

    # Umbrales iniciales; pueden ajustarse con el parámetro config.
    ANGULO_EXTENSION = 160.0
    ANGULO_FLEXION = 120.0
    PULGAR_EXTENSION = 1.0
    PULGAR_FLEXION = 0.7
    FOTOGRAMAS_SOSTENER = 3

    def __init__(self):
        self.reiniciar()

    def reiniciar(self):
        self.repeticiones = 0
        self._reiniciar_seguimiento()

    def _reiniciar_seguimiento(self):
        """Vuelve a la posición inicial sin borrar las repeticiones."""
        self.fase = "buscar_posicion_inicial"
        # True = extendido, False = flexionado, None = aún sin clasificar.
        self.dedos = {nombre: None for nombre in NOMBRES_DEDOS}
        self.dedo_activo = None
        self.fotogramas_sostenidos = 0

    def _leer_umbrales(self, config):
        ajustes = config or {}
        umbrales = {
            "angulo_extension": float(ajustes.get("angulo_extension", self.ANGULO_EXTENSION)),
            "angulo_flexion": float(ajustes.get("angulo_flexion", self.ANGULO_FLEXION)),
            "pulgar_extension": float(ajustes.get("pulgar_extension", self.PULGAR_EXTENSION)),
            "pulgar_flexion": float(ajustes.get("pulgar_flexion", self.PULGAR_FLEXION)),
            "fotogramas_sostener": int(ajustes.get("fotogramas_sostener", self.FOTOGRAMAS_SOSTENER)),
        }
        if not 0 <= umbrales["angulo_flexion"] < umbrales["angulo_extension"] <= 180:
            raise ValueError("Umbrales de ángulo no válidos.")
        if not 0 <= umbrales["pulgar_flexion"] < umbrales["pulgar_extension"]:
            raise ValueError("Umbrales del pulgar no válidos.")
        if umbrales["fotogramas_sostener"] < 1:
            raise ValueError("Se necesita al menos un fotograma para sostener.")
        return umbrales

    @staticmethod
    def _clasificar(valor_actual, medida, umbral_extension, umbral_flexion):
        """Aplica histéresis: en la zona intermedia se conserva el valor previo."""
        if medida >= umbral_extension:
            return True
        if medida <= umbral_flexion:
            return False
        return valor_actual

    def _actualizar_dedos(self, landmarks, ancho_palma, umbrales):
        for nombre, (mcp, pip, punta) in DEDOS_LARGOS.items():
            angulo = calcular_angulo(landmarks[mcp], landmarks[pip], landmarks[punta])
            self.dedos[nombre] = self._clasificar(
                self.dedos[nombre], angulo,
                umbrales["angulo_extension"], umbrales["angulo_flexion"],
            )

        separacion_pulgar = distancia(landmarks[4], landmarks[9]) / ancho_palma
        self.dedos["pulgar"] = self._clasificar(
            self.dedos["pulgar"], separacion_pulgar,
            umbrales["pulgar_extension"], umbrales["pulgar_flexion"],
        )

    def evaluar(self, landmarks, calibracion=None, config=None):
        # Comprobar que se hayan detectado los 21 puntos de la mano.
        if not landmarks or len(landmarks) != 21:
            self._reiniciar_seguimiento()
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="¡No veo bien tu mano! Ponla frente a la cámara. 🖐️",
                repeticiones=self.repeticiones,
            )

        ancho_palma = distancia(landmarks[5], landmarks[17])
        if ancho_palma <= 1e-6:
            self._reiniciar_seguimiento()
            return ResultadoEjercicio(
                estado="NOT_DETECTED",
                mensaje="¡Acomoda tu mano frente a la cámara! 📷",
                repeticiones=self.repeticiones,
            )

        # Permitir modificar los umbrales sin cambiar la lógica del ejercicio.
        try:
            umbrales = self._leer_umbrales(config)
        except (TypeError, ValueError):
            return ResultadoEjercicio(
                estado="INCORRECT",
                mensaje="¡Ups! Algo no salió bien. Avísale a un adulto.",
                repeticiones=self.repeticiones,
            )

        self._actualizar_dedos(landmarks, ancho_palma, umbrales)
        extendidos = [nombre for nombre in NOMBRES_DEDOS if self.dedos[nombre] is True]
        mano_cerrada = all(valor is False for valor in self.dedos.values())

        repeticion = False
        estado = "IN_PROGRESS"

        # Fase 1: encontrar la mano cerrada como posición inicial.
        if self.fase == "buscar_posicion_inicial":
            if mano_cerrada:
                self.fase = "esperando_extension"
                mensaje = "¡Listo! ✊ Ahora saca un solo dedito, el que quieras. ☝️"
            else:
                mensaje = "¡Haz un puñito para empezar! ✊"

        # Fase 2: detectar y sostener la extensión de un único dedo.
        elif self.fase == "esperando_extension":
            if len(extendidos) > 1:
                self.dedo_activo = None
                self.fotogramas_sostenidos = 0
                estado = "INCORRECT"
                mensaje = "¡Saca solo un dedito! Los demás, escondidos. ☝️"
            elif len(extendidos) == 1:
                dedo = extendidos[0]
                if dedo != self.dedo_activo:
                    self.dedo_activo = dedo
                    self.fotogramas_sostenidos = 0
                self.fotogramas_sostenidos += 1
                estado = "HOLD"
                if self.fotogramas_sostenidos >= umbrales["fotogramas_sostener"]:
                    self.fase = "esperando_retorno"
                    mensaje = f"¡Hola, dedo {dedo}! 👋 Ahora escóndelo otra vez."
                else:
                    mensaje = f"¡Deja estirado el dedo {dedo}! ☝️"
            else:
                self.dedo_activo = None
                self.fotogramas_sostenidos = 0
                mensaje = "¡Saca un dedito y esconde los demás! ☝️"

        # Fase 3: detectar el regreso a la mano cerrada.
        elif self.fase == "esperando_retorno":
            otros_extendidos = [dedo for dedo in extendidos if dedo != self.dedo_activo]
            if otros_extendidos:
                self._reiniciar_seguimiento()
                estado = "INCORRECT"
                mensaje = "¡Uy, salieron varios dedos! 😄 Haz un puñito y prueba otra vez."
            elif mano_cerrada:
                self.repeticiones += 1
                repeticion = True
                estado = "SUCCESS"
                mensaje = f"¡Muy bien, dedo {self.dedo_activo}! 🌟 Ahora saca otro dedito."
                self.fase = "esperando_extension"
                self.dedo_activo = None
                self.fotogramas_sostenidos = 0
            else:
                mensaje = f"¡Esconde el dedo {self.dedo_activo} para cerrar la mano! ✊"

        return ResultadoEjercicio(
            estado=estado,
            mensaje=mensaje,
            repeticion_completada=repeticion,
            repeticiones=self.repeticiones,
            metrica=float(len(extendidos)),
        )
