/* Sonidos breves generados localmente; no se descargan pistas externas. */
window.HandMotionAudio = (() => {
  let silenciado = false;
  let contexto = null;

  function reproducir(frecuencia = 620, duracion = 0.12) {
    if (silenciado) return;
    try {
      contexto ||= new (window.AudioContext || window.webkitAudioContext)();
      const oscilador = contexto.createOscillator();
      const volumen = contexto.createGain();
      oscilador.type = "sine";
      oscilador.frequency.value = frecuencia;
      volumen.gain.setValueAtTime(0.0001, contexto.currentTime);
      volumen.gain.exponentialRampToValueAtTime(0.07, contexto.currentTime + 0.015);
      volumen.gain.exponentialRampToValueAtTime(0.0001, contexto.currentTime + duracion);
      oscilador.connect(volumen);
      volumen.connect(contexto.destination);
      oscilador.start();
      oscilador.stop(contexto.currentTime + duracion + 0.02);
    } catch (error) {
      console.warn("No fue posible reproducir el sonido:", error);
    }
  }

  return {
    acierto: () => reproducir(740, 0.16),
    aviso: () => reproducir(360, 0.11),
    alternar: () => { silenciado = !silenciado; return silenciado; },
    estaSilenciado: () => silenciado,
  };
})();
