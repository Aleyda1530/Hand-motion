"""Contrato común para los módulos de ejercicios de mano."""

from dataclasses import asdict, dataclass


@dataclass
class ResultadoEjercicio:
    estado: str = "NOT_DETECTED"
    mensaje: str = "Coloca la mano frente a la cámara."
    repeticion_completada: bool = False
    repeticiones: int = 0
    metrica: float | None = None

    def a_dict(self) -> dict:
        return asdict(self)


class EjercicioBase:
    identificador = "sin_id"
    nombre = "Ejercicio sin nombre"

    def evaluar(self, landmarks, calibracion=None, config=None) -> ResultadoEjercicio:
        raise NotImplementedError("Cada ejercicio debe implementar evaluar().")

    def reiniciar(self):
        """Restablece contadores y estados internos cuando comienza otra sesión."""
        pass
