"""Detección de una mano con MediaPipe Hands."""

import cv2
import mediapipe as mp


class HandTracker:
    def __init__(self, max_manos: int = 1, confianza_deteccion: float = 0.6, confianza_seguimiento: float = 0.6):
        self.mp_hands = mp.solutions.hands
        self.detector = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=max_manos,
            min_detection_confidence=confianza_deteccion,
            min_tracking_confidence=confianza_seguimiento,
        )

    def detectar(self, fotograma):
        """Devuelve 21 puntos [x, y, z] normalizados o None si no hay mano."""
        imagen_rgb = cv2.cvtColor(fotograma, cv2.COLOR_BGR2RGB)
        imagen_rgb.flags.writeable = False
        resultado = self.detector.process(imagen_rgb)
        if not resultado.multi_hand_landmarks:
            return None

        mano = resultado.multi_hand_landmarks[0]
        return [[punto.x, punto.y, punto.z] for punto in mano.landmark]

    def cerrar(self):
        self.detector.close()
