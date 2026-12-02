# Arquitectura de Hand motion

## Flujo general

1. El navegador solicita permiso para utilizar la webcam.
2. JavaScript obtiene fotogramas de la cámara y los envía a `POST /api/detectar`.
3. Flask decodifica el fotograma y `HandTracker` procesa la imagen con MediaPipe.
4. MediaPipe devuelve 21 landmarks normalizados (coordenadas x, y, z).
5. El módulo del ejercicio evalúa el gesto y responde con un `ResultadoEjercicio`.
6. La interfaz actualiza las indicaciones y las repeticiones. Al finalizar, se registra el resumen en SQLite.

## Responsabilidades

- `camera/capture.py`: decodificar fotogramas recibidos.
- `vision/hand_tracker.py`: localizar la mano y entregar landmarks.
- `vision/angles.py`: distancias y ángulos geométricos.
- `vision/smoothing.py`: suavizar mediciones cuando un ejercicio lo necesite.
- `ejerciciosMano/`: criterios particulares de cada movimiento.
- `game/`: puntuación, niveles y datos temporales de la sesión.
- `storage/`: almacenamiento local del historial.
- `frontend/`: navegación, cámara, visualización y experiencia de juego.

## Endpoints

| Método | Ruta | Función |
|---|---|---|
| GET | `/api/salud` | Verificar que el servidor está activo. |
| GET | `/api/ejercicios` | Consultar los ocho ejercicios. |
| POST | `/api/detectar` | Procesar un fotograma para el ejercicio indicado. |
| POST | `/api/sesiones` | Guardar el resumen de una sesión. |
| GET | `/api/historial` | Consultar las últimas sesiones locales. |

## Privacidad

Los fotogramas se procesan en memoria y no se escriben en disco. SQLite conserva únicamente los datos resumidos de la sesión. No incluir mecanismos de grabación por defecto.
