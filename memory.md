Guarda el siguiente contenido como `MEMORY.md` en la raíz de tu repositorio (`hand-motion/MEMORY.md`). Sirve como referencia técnica del proyecto y como contexto fijo si trabajas con asistentes de código en GitHub.

```markdown
# MEMORY.md — Proyecto Hand motion

## 1. Descripción General y Alcance
- **Definición oficial del proyecto:** Hand motion es un juego interactivo que utiliza visión artificial para reconocer movimientos de la mano mediante una cámara web. El sistema procesa las imágenes capturadas, identifica puntos de referencia de la mano y evalúa determinados gestos y ejercicios. Además, proporciona retroalimentación al usuario y permite registrar su desempeño mediante repeticiones, puntuaciones y sesiones.
- **Alcance y privacidad:** Aplicación de demostración académica con fines lúdicos y descriptivos. **No** constituye evaluación, diagnóstico ni medida de recuperación médica. Los fotogramas se procesan en memoria y **no se almacenan imágenes ni videos**.

## 2. Stack Tecnológico y Ejecución Local
- **Backend:** Python 3.11 (64 bits recomendado) + Flask.
- **Visión artificial:** OpenCV + MediaPipe Hands (21 puntos de referencia / *landmarks*) + NumPy.
- **Frontend:** HTML, CSS y JavaScript vanilla (sin framework).
- **Persistencia:** SQLite local (`alias`, `ejercicio`, `repeticiones`, `intentos`, `puntos`, `duracion_seg`).
- **Pruebas:** `pytest`.

### Comandos base (Windows)
```bash
py -3.11 -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m backend.app

```

* **URL local obligatoria:** `http://127.0.0.1:5000` o `localhost` (requerido por el navegador para habilitar permisos de webcam; no abrir `index.html` como archivo local).

## 3. Estructura del Repositorio

```text
hand-motion/
├── README.md
├── requirements.txt
├── .gitignore
├── docs/                  # arquitectura.md, instalacion.md, pruebas.md
├── backend/
│   ├── app.py
│   ├── camera/capture.py
│   ├── vision/            # hand_tracker.py, angles.py, smoothing.py
│   ├── ejerciciosMano/    # base_ejercicio.py, gesto01.py ... gesto08.py
│   ├── game/              # puntuacion.py, niveles.py, gestor_sesion.py
│   └── storage/           # base_datos.py
├── frontend/
│   ├── index.html
│   ├── css/estilos.css
│   ├── js/                # app.js, juego.js, audio.js, progreso.js
│   └── assets/            # images/, music/, sounds/
└── tests/                 # test_angulos.py, test_puntuacion.py, etc.

```

## 4. Contrato Técnico de los Ejercicios (Reglas Estrictas)

* **Firma obligatoria:**
```python
evaluar(landmarks, calibracion=None, config=None) -> ResultadoEjercicio

```


* **Estados permitidos (identificadores estables):**
* `NOT_DETECTED`: no se detecta el gesto, faltan puntos o hay oclusión.
* `IN_PROGRESS`: el ejercicio está en curso.
* `SUCCESS`: se completó una repetición o acción válida.
* `INCORRECT`: ejecución fuera de criterio.
* `HOLD`: posición sostenida correctamente.


* **Reglas de diseño:**
1. **Sin estimar datos ausentes:** Si parte de la mano está oculta o no se puede medir con fiabilidad, devolver siempre `NOT_DETECTED`.
2. **Aislamiento de responsabilidades:** Ningún módulo `gestoXX.py` debe modificar el puntaje global, el temporizador, la base de datos ni la interfaz; solo devuelve `ResultadoEjercicio`.
3. **Idioma:** Todos los mensajes visibles al usuario deben estar en español.
4. **Calidad y pruebas:** Cada ejercicio debe documentar los *landmarks* utilizados, sus umbrales configurables y contar con **al menos 3 casos de prueba** en `pytest`.



## 5. Flujo de Trabajo en GitHub

* **Prohibido trabajar directo en `main`.** Usar ramas de funcionalidad: `feature/gesto-07`, `feature/gesto-08`, etc.
* Commits pequeños, descriptivos y atómicos.
* **Nunca subir al repositorio:** `.venv/`, bases de datos locales (`.db`, `.sqlite`), credenciales, capturas ni videos de usuarios.

## 6. Distribución del Equipo

| Integrante | Módulos de código | Responsabilidad en el informe |
| --- | --- | --- |
| Aleyda Quispe | `gesto01.py`, `gesto02.py` | Sec. 1 (Introducción), 2 (Problemática), 6 (Propuesta), 7 (su bloque) |
| Camilo Capatinta | `gesto03.py`, `gesto04.py` | Sec. 4 (Herramientas), 5 (Instalación), 7 (su bloque) |
| Karen Alvarez | `gesto05.py`, `gesto06.py` | Sec. 3 (Trabajos relacionados), 7 (su bloque), 8 (Resultados/capturas) |
| **Johan Vilca** | `gesto07.py`, `gesto08.py` + soporte juego/sesión/audio | Sec. 7 (su bloque), 9 (Viabilidad), 10 (Trabajos futuros), 11 (Conclusiones), 12 (Referencias) |

## 7. Plan de Modificaciones y Entregables — Johan Vilca

### 7.1 Desarrollo de Código y Pruebas

1. **`backend/ejerciciosMano/gesto07.py` — Flexión y extensión de muñeca**
* **Definición funcional:** Inclinar la muñeca hacia adelante (flexión) y hacia atrás (extensión), manteniendo el antebrazo estable.
* **Implementación requerida:**
* Validar presencia y confianza/visibilidad de muñeca (`0`) y puntos de referencia de palma/nudillos (`5`, `9`, `17`) y referencia de antebrazo/calibración.
* Verificar estabilidad del antebrazo (desplazamiento dentro de tolerancia) y ángulo de inclinación de muñeca frente a umbrales configurables (`config`).
* Devolver `NOT_DETECTED` ante oclusión o datos incompletos; `INCORRECT` si hay movimiento brusco/inestabilidad del antebrazo; `IN_PROGRESS` durante el recorrido; `SUCCESS` (o `HOLD`) al alcanzar el umbral válido.
* Documentar *landmarks* y umbrales en docstring y añadir >= 3 pruebas en `tests/test_gesto07.py`.




2. **`backend/ejerciciosMano/gesto08.py` — Agarre y liberación**
* **Definición funcional:** Simular el agarre de un objeto con la mano y posteriormente abrirla para soltarlo.
* **Implementación requerida:**
* Validar muñeca (`0`), nudillos MCP (`5`, `9`, `13`, `17`) y puntas de los dedos (`4`, `8`, `12`, `16`, `20`).
* Evaluar la transición o estados de cierre funcional (agarre simulado) y apertura completa (liberación) mediante distancias normalizadas o ángulos articulares configurables.
* Devolver `NOT_DETECTED` si algún dedo relevante está ocluido; gestionar transiciones limpias entre agarre (`HOLD` / fase 1) y liberación (`SUCCESS` al completar el ciclo).
* Documentar *landmarks* y umbrales en docstring y añadir >= 3 pruebas en `tests/test_gesto08.py`.




3. **Integración de Juego, Persistencia y Audio (Documentación en Sec. 7)**
* `backend/game/puntuacion.py` y `backend/game/niveles.py`: cálculo de puntos/rachas y parámetros por nivel según el estado recibido.
* `backend/game/gestor_sesion.py` y `backend/storage/base_datos.py`: ciclo de vida de sesión y registro en SQLite sin almacenamiento multimedia.
* `frontend/js/audio.js`: reproducción de efectos sonoros de retroalimentación según estado del ejercicio.



### 7.2 Secciones del Informe a Entregar

* **Sección 7 (bloque Johan):** Documentar `puntuacion.py`/`niveles.py`, `gestor_sesion.py`/`base_datos.py`, `audio.js`, `gesto07.py` y `gesto08.py` (finalidad, funcionamiento, fragmento real de código, explicación de variables/cálculos y prueba realizada).
* **Sección 9 — Viabilidad del Proyecto:** Viabilidad técnica, económica y operativa + limitaciones reales (iluminación, posición de la mano/estabilidad del antebrazo, calidad de cámara).
* **Sección 10 — Trabajos Futuros:** Propuestas de ampliación sin presentarlas como implementadas (nuevos gestos, calibración personalizada, ambas manos, gráficos de historial, despliegue web, validación con especialistas).
* **Sección 11 — Conclusiones:** 3 a 5 conclusiones concretas respaldadas por resultados y pruebas.
* **Sección 12 — Referencias:** Formato APA 7, orden alfabético, sangría francesa y DOI/URL (consolidando fuentes de todo el equipo).

## 8. Checklist de Progreso

* [ ] Crear rama `feature/gesto-07` desde `main` actualizada.
* [ ] Implementar y documentar `backend/ejerciciosMano/gesto07.py`.
* [ ] Crear >= 3 pruebas unitarias para `gesto07.py` y pasar `pytest`.
* [ ] Crear rama `feature/gesto-08` (o integrar tras PR) e implementar `backend/ejerciciosMano/gesto08.py`.
* [ ] Crear >= 3 pruebas unitarias para `gesto08.py` y pasar `pytest`.
* [ ] Verificar integración de `gesto07` y `gesto08` con `puntuacion.py`, `gestor_sesion.py`, `base_datos.py` y `audio.js`.
* [ ] Insertar fragmentos reales finales en la Sección 7 del informe y consolidar Secciones 9, 10, 11 y 12 (APA 7).

```

Si quieres que este archivo quede solo como guía personal en tu computadora sin subirlo al repositorio compartido, añade `MEMORY.md` a tu `.gitignore` local (`.git/info/exclude`)[cite: 1].

<FollowUp label="¿Empezamos implementando gesto07.py con sus pruebas en pytest?" query="Implementa el código completo de backend/ejerciciosMano/gesto07.py (flexión y extensión de muñeca manteniendo el antebrazo estable) junto con sus pruebas unitarias en pytest."/>

```