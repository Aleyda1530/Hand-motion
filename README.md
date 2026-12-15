# Hand motion

**Hand motion** es una base de proyecto para un juego de ejercicios de movilidad de la mano. Utiliza Python y MediaPipe para analizar los fotogramas que recibe desde la webcam del navegador, y HTML, CSS y JavaScript para mostrar la experiencia de juego.

> La puntuación y el progreso son indicadores lúdicos y descriptivos. No constituyen una evaluación, diagnóstico ni medida de recuperación médica.

## 1. Tecnologías

- **Backend:** Python + Flask.
- **Visión artificial:** OpenCV + MediaPipe Hands.
- **Frontend:** HTML, CSS y JavaScript sin framework.
- **Persistencia:** SQLite para el historial local de sesiones.
- **Pruebas:** pytest.

La cámara se solicita desde el navegador. Los fotogramas se envían al backend local para detectar los 21 puntos de referencia de la mano. El proyecto no guarda imágenes ni videos.

## 2. Requisitos

- Windows 10/11, Linux o macOS.
- Python **3.11 de 64 bits** recomendado.
- Webcam y navegador actualizado.
- Conexión a internet durante la instalación de las dependencias.

## 3. Instalación en Windows

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
py -3.11 -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Si `py -3.11` no está disponible, utiliza `python -m venv .venv` con una versión de Python compatible.

## 4. Ejecutar el juego

Desde la carpeta raíz `hand-motion`:

```bash
python -m backend.app
```

Abre en el navegador: <http://127.0.0.1:5000>

Al iniciar un ejercicio, acepta el permiso de uso de la cámara. Para que el navegador permita acceder a la webcam, utiliza `localhost` o `127.0.0.1`; no abras `index.html` directamente desde el explorador de archivos.

Para detener el servidor, pulsa `Ctrl + C` en la terminal.

## 5. Estructura del proyecto

## 5. Estructura del proyecto

```text
hand-motion/
├── backend/
│   ├── camera/
│   │   ├── __init__.py
│   │   └── capture.py
│   ├── data/
│   │   ├── .gitkeep
│   │   └── sesiones.db
│   ├── ejerciciosMano/
│   │   ├── __init__.py
│   │   ├── base_ejercicio.py
│   │   ├── gesto01.py
│   │   ├── gesto02.py
│   │   ├── gesto03.py
│   │   ├── gesto04.py
│   │   ├── gesto05.py
│   │   ├── gesto06.py
│   │   ├── gesto07.py
│   │   └── gesto08.py
│   ├── game/
│   ├── storage/
│   │   ├── __init__.py
│   │   └── base_datos.py
│   ├── vision/
│   │   ├── __init__.py
│   │   ├── angles.py
│   │   ├── hand_tracker.py
│   │   └── smoothing.py
│   ├── __init__.py
│   └── app.py
├── docs/
│   ├── arquitectura.md
│   ├── instalacion.md
│   └── pruebas.md
├── frontend/
│   ├── assets/
│   │   ├── images/
│   │   ├── music/
│   │   └── sounds/
│   ├── css/
│   │   ├── colores.css
│   │   ├── estilos.css
│   │   └── ninos.css
│   ├── js/
│   │   ├── app.js
│   │   ├── audio.js
│   │   ├── juego.js
│   │   ├── progreso.js
│   │   └── videojuegos.js
│   └── index.html
├── tests/
│   ├── test_angulos.py
│   ├── test_gesto02.py
│   ├── test_gesto03.py
│   ├── test_gesto04.py
│   ├── test_gesto05.py
│   ├── test_gesto06.py
│   ├── test_gesto07.py
│   ├── test_gesto08.py
│   └── test_puntuacion.py
├── .gitignore
├── memory.md
├── README.md
└── requirements.txt
```

## 6. Contrato común de los ejercicios

Todos los ejercicios deben recibir los 21 landmarks normalizados y devolver un `ResultadoEjercicio` con los mismos campos. La firma de referencia es:

```python
evaluar(landmarks, calibracion=None, config=None) -> ResultadoEjercicio
```

Los estados se conservan con identificadores estables para facilitar la integración:

- `NOT_DETECTED`: no se detecta el gesto o faltan datos.
- `IN_PROGRESS`: el ejercicio está en curso.
- `SUCCESS`: se completó una repetición o acción válida.
- `INCORRECT`: se detectó una ejecución que no cumple el criterio.
- `HOLD`: se mantiene correctamente una posición.

Los textos que ve el usuario están en español. Cada módulo debe evitar modificar el puntaje global o la interfaz: únicamente devuelve su resultado. El controlador principal gestiona puntuación, temporizador, sonidos y sesiones.

### Distribución inicial

| Integrante | Módulos | Ejercicios |
|---|---|---|
| Aleyda Quispe | `gesto01.py`, `gesto02.py` | Abrir y cerrar la mano; abducción y aducción del pulgar |
| Camilo Capatinta | `gesto03.py`, `gesto04.py` | Extensión individual; separación y unión de dedos |
| Karen Alvarez | `gesto05.py`, `gesto06.py` | Pinza pulgar-índice; flexión y extensión de dedos |
| Johan Vilca | `gesto07.py`, `gesto08.py` | Flexión y extensión de muñeca; agarre y liberación |

Los módulos 03–08 son plantillas funcionales de integración, no detectores terminados. Cada responsable debe completar sus criterios, calibración y pruebas.

## 7. Reglas de desarrollo

- Trabajar en ramas `feature/gesto-01`, `feature/gesto-02`, etc.; no desarrollar directamente en `main`.
- Usar nombres claros y commits pequeños.
- No subir `.venv`, bases de datos locales, credenciales, capturas ni videos de usuarios.
- Todo ejercicio debe documentar landmarks, umbrales configurables y al menos tres casos de prueba.
- Si una parte de la mano está oculta o no puede medirse con fiabilidad, devolver `NOT_DETECTED`; no estimar un dato ausente.

## 8. Privacidad y alcance

La webcam se usa durante el ejercicio. Los fotogramas se procesan en memoria y no se almacenan. El historial local registra alias, ejercicio, repeticiones, intentos, puntos y duración; no guarda imágenes. La aplicación es una demostración académica y no reemplaza indicaciones de profesionales de salud.
