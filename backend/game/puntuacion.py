"""Reglas básicas de puntuación del juego."""


class Puntuacion:
    PUNTOS_POR_REPETICION = 10

    def __init__(self):
        self.puntos = 0
        self.aciertos = 0
        self.intentos = 0

    def registrar_intento(self):
        self.intentos += 1

    def registrar_acierto(self):
        self.aciertos += 1
        self.puntos += self.PUNTOS_POR_REPETICION
        return self.puntos

    def reiniciar(self):
        self.puntos = self.aciertos = self.intentos = 0
