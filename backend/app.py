"""Punto de entrada de la API local de Hand motion."""

from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory

from backend.camera.capture import decodificar_fotograma
from backend.ejerciciosMano.gesto01 import Gesto01
from backend.ejerciciosMano.gesto02 import Gesto02
from backend.ejerciciosMano.gesto03 import Gesto03
from backend.ejerciciosMano.gesto04 import Gesto04
from backend.ejerciciosMano.gesto05 import Gesto05
from backend.ejerciciosMano.gesto06 import Gesto06
from backend.ejerciciosMano.gesto07 import Gesto07
from backend.ejerciciosMano.gesto08 import Gesto08
from backend.storage.base_datos import inicializar_bd, guardar_sesion, obtener_historial
from backend.vision.hand_tracker import HandTracker

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = Flask(__name__, static_folder=str(FRONTEND_DIR), static_url_path="/static")

# Se conserva una instancia por ejercicio para mantener su estado entre fotogramas.
ejercicios = {
    "gesto01": Gesto01(),
    "gesto02": Gesto02(),
    "gesto03": Gesto03(),
    "gesto04": Gesto04(),
    "gesto05": Gesto05(),
    "gesto06": Gesto06(),
    "gesto07": Gesto07(),
    "gesto08": Gesto08(),
}

tracker = HandTracker()
inicializar_bd()

EJERCICIOS = [
    {"id": "gesto01", "numero": "01", "nombre": "Abrir y cerrar la mano", "descripcion": "Alterna suavemente entre abrir la palma y cerrar la mano.", "nivel": "Básico", "disponible": True, "duracion": "2–3 min"},
    {"id": "gesto02", "numero": "02", "nombre": "Abducción y aducción del pulgar", "descripcion": "Separa lateralmente el pulgar de la palma y vuelve a acercarlo.", "nivel": "Básico", "disponible": True, "duracion": "2–3 min"},
<<<<<<< HEAD
    {"id": "gesto03", "numero": "03", "nombre": "Extensión individual de dedos", "descripcion": "Extiende un dedo a la vez manteniendo los demás flexionados.", "nivel": "Intermedio", "disponible": True, "duracion": "2–3 min"},
    {"id": "gesto04", "numero": "04", "nombre": "Separación y unión de dedos", "descripcion": "Separa los dedos y vuelve a juntarlos de forma controlada.", "nivel": "Intermedio", "disponible": True, "duracion": "2–3 min"},
    {"id": "gesto05", "numero": "05", "nombre": "Pinza pulgar–índice", "descripcion": "Junta las puntas del pulgar y del índice formando una pinza.", "nivel": "Intermedio", "disponible": False, "duracion": "En preparación"},
    {"id": "gesto06", "numero": "06", "nombre": "Flexión y extensión de dedos", "descripcion": "Realiza movimientos controlados de flexión y extensión.", "nivel": "Intermedio", "disponible": False, "duracion": "En preparación"},
    {"id": "gesto07", "numero": "07", "nombre": "Flexión y extensión de muñeca", "descripcion": "Inclina la muñeca dentro de un rango cómodo.", "nivel": "Avanzado", "disponible": False, "duracion": "En preparación"},
    {"id": "gesto08", "numero": "08", "nombre": "Agarre y liberación", "descripcion": "Simula un agarre suave y luego relaja la mano.", "nivel": "Avanzado", "disponible": False, "duracion": "En preparación"},
=======
    {"id": "gesto03", "numero": "03", "nombre": "Extensión individual de dedos", "descripcion": "Extiende un dedo a la vez manteniendo los demás relajados.", "nivel": "Intermedio", "disponible": False, "duracion": "En preparación"},
    {"id": "gesto04", "numero": "04", "nombre": "Separación y unión de dedos", "descripcion": "Separa los dedos y vuelve a juntarlos de forma controlada.", "nivel": "Intermedio", "disponible": False, "duracion": "En preparación"},
    {"id": "gesto05", "numero": "05", "nombre": "Pinza pulgar–índice", "descripcion": "Junta las puntas del pulgar y del índice formando una pinza.", "nivel": "Intermedio", "disponible": True, "duracion": "2–3 min"},
    {"id": "gesto06", "numero": "06", "nombre": "Flexión y extensión de dedos", "descripcion": "Realiza movimientos controlados de flexión y extensión.", "nivel": "Intermedio", "disponible": True, "duracion": "2–3 min"},
    {"id": "gesto07", "numero": "07", "nombre": "Flexión y extensión de muñeca", "descripcion": "Inclina la muñeca dentro de un rango cómodo.", "nivel": "Avanzado", "disponible": True, "duracion": "2–3 min"},
    {"id": "gesto08", "numero": "08", "nombre": "Agarre y liberación", "descripcion": "Simula un agarre suave y luego relaja la mano.", "nivel": "Avanzado", "disponible": True, "duracion": "2–3 min"},
>>>>>>> origin/main
]


@app.get("/")
def inicio():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/api/salud")
def estado_servidor():
    return jsonify({"estado": "ok", "proyecto": "Hand motion"})


@app.get("/api/ejercicios")
def listar_ejercicios():
    return jsonify(EJERCICIOS)


@app.post("/api/ejercicios/<ejercicio_id>/reiniciar")
def reiniciar_ejercicio(ejercicio_id):
    ejercicio = ejercicios.get(ejercicio_id)
    if ejercicio is None:
        return jsonify({"error": "El ejercicio solicitado no existe."}), 404
    ejercicio.reiniciar()
    return jsonify({"mensaje": "Ejercicio reiniciado."})


@app.post("/api/detectar")
def detectar_gesto():
    datos = request.get_json(silent=True) or {}
    ejercicio_id = datos.get("ejercicio_id")
    imagen_data = datos.get("imagen", "")

    if ejercicio_id not in ejercicios:
        return jsonify({"error": "El ejercicio solicitado no existe."}), 400
    if not imagen_data or "," not in imagen_data:
        return jsonify({"error": "No se recibió un fotograma válido."}), 400

    try:
        imagen = decodificar_fotograma(imagen_data.split(",", 1)[1])
    except (ValueError, TypeError):
        return jsonify({"error": "No se pudo leer el fotograma."}), 400

    if imagen is None:
        return jsonify({"error": "El fotograma está vacío o tiene un formato no válido."}), 400

    landmarks = tracker.detectar(imagen)
    if landmarks is None:
        return jsonify({
            "mano_detectada": False,
            "resultado": {"estado": "NOT_DETECTED", "mensaje": "Coloca la mano dentro del recuadro.", "repeticion_completada": False, "repeticiones": 0, "metrica": None},
        })

    resultado = ejercicios[ejercicio_id].evaluar(landmarks)
    return jsonify({"mano_detectada": True, "landmarks": landmarks, "resultado": resultado.a_dict()})


@app.post("/api/sesiones")
def registrar_sesion():
    datos = request.get_json(silent=True) or {}
    try:
        sesion_id = guardar_sesion(datos)
    except (KeyError, TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 400
    return jsonify({"id": sesion_id, "mensaje": "Sesión guardada."}), 201


@app.get("/api/historial")
def historial():
    alias = request.args.get("alias", "")
    return jsonify(obtener_historial(alias))


if __name__ == "__main__":
    print("\nHand motion está disponible en http://127.0.0.1:5000\n")
    app.run(host="127.0.0.1", port=5000, debug=False, threaded=True)
