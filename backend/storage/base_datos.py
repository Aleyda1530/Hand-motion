
"""Persistencia local del historial; no almacena imágenes ni videos."""

import sqlite3
from pathlib import Path

RUTA_BD = Path(__file__).resolve().parent.parent / "data" / "sesiones.db"


def conectar():
    RUTA_BD.parent.mkdir(parents=True, exist_ok=True)
    conexion = sqlite3.connect(RUTA_BD)
    conexion.row_factory = sqlite3.Row
    return conexion


def inicializar_bd():
    with conectar() as conexion:
        conexion.execute("""
            CREATE TABLE IF NOT EXISTS sesiones (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                alias TEXT NOT NULL,
                fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                ejercicio_id TEXT NOT NULL,
                repeticiones INTEGER NOT NULL DEFAULT 0,
                intentos INTEGER NOT NULL DEFAULT 0,
                puntos INTEGER NOT NULL DEFAULT 0,
                duracion_segundos INTEGER NOT NULL DEFAULT 0
            )
        """)


def guardar_sesion(datos: dict) -> int:
    campos = {
        "alias": str(datos.get("alias", "Invitado")).strip()[:40] or "Invitado",
        "ejercicio_id": str(datos["ejercicio_id"]).strip(),
        "repeticiones": max(0, int(datos.get("repeticiones", 0))),
        "intentos": max(0, int(datos.get("intentos", 0))),
        "puntos": max(0, int(datos.get("puntos", 0))),
        "duracion_segundos": max(0, int(datos.get("duracion_segundos", 0))),
    }

    if not campos["ejercicio_id"].startswith("gesto"):
        raise ValueError("El identificador del ejercicio no es válido.")

    with conectar() as conexion:
        cursor = conexion.execute("""
            INSERT INTO sesiones (
                alias, ejercicio_id, repeticiones,
                intentos, puntos, duracion_segundos
            )
            VALUES (
                :alias, :ejercicio_id, :repeticiones,
                :intentos, :puntos, :duracion_segundos
            )
        """, campos)

        return int(cursor.lastrowid)


def obtener_historial(alias: str = "") -> list[dict]:
    with conectar() as conexion:
        if alias.strip():
            filas = conexion.execute(
                """
                SELECT * FROM sesiones
                WHERE alias = ?
                ORDER BY fecha DESC
                LIMIT 30
                """,
                (alias.strip()[:40],)
            ).fetchall()
        else:
            filas = conexion.execute("""
                SELECT * FROM sesiones
                ORDER BY fecha DESC
                LIMIT 30
            """).fetchall()

    return [dict(fila) for fila in filas]


def obtener_repeticiones_por_ejercicio(alias: str = "") -> dict:
    """Suma todas las repeticiones acumuladas de cada ejercicio."""

    with conectar() as conexion:
        if alias.strip():
            filas = conexion.execute("""
                SELECT ejercicio_id, SUM(repeticiones) AS total
                FROM sesiones
                WHERE alias = ?
                GROUP BY ejercicio_id
            """, (alias.strip()[:40],)).fetchall()
        else:
            filas = conexion.execute("""
                SELECT ejercicio_id, SUM(repeticiones) AS total
                FROM sesiones
                GROUP BY ejercicio_id
            """).fetchall()

    return {
        fila["ejercicio_id"]: fila["total"]
        for fila in filas
    }
