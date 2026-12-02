"""Utilidades para preparar fotogramas enviados desde el navegador."""

import base64
import binascii

import cv2
import numpy as np


def decodificar_fotograma(imagen_base64: str):
    """Convierte una cadena Base64 JPEG/PNG en una imagen OpenCV BGR."""
    try:
        contenido = base64.b64decode(imagen_base64, validate=True)
    except (binascii.Error, ValueError) as error:
        raise ValueError("Imagen Base64 no válida.") from error

    arreglo = np.frombuffer(contenido, dtype=np.uint8)
    return cv2.imdecode(arreglo, cv2.IMREAD_COLOR)
