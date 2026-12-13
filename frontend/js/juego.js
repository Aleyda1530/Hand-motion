
/* Control de cámara, reconocimiento de movimientos y sesiones. */
window.HandMotionJuego = (() => {
  const video = document.getElementById("videoCamara");
  const canvas = document.getElementById("canvasCamara");
  const contexto = canvas.getContext("2d");
  const marco = document.getElementById("marcoCamara");
  const estadoCamara = document.getElementById("estadoCamara");
  const mensaje = document.getElementById("mensajeEstado");
  const activar = document.getElementById("activarCamara");
  const finalizar = document.getElementById("finalizarEjercicio");

  let flujo = null;
  let temporizador = null;
  let ejercicioActual = null;
  let procesando = false;
  let terminando = false;
  let repeticiones = 0;
  let intentos = 0;
  let puntos = 0;
  let inicioSesion = 0;
  let callbackMinijuego = null;

  const objetivo = 5;
  const alias = "Invitado";

  const pasosMovimiento = {
    gesto01: "Cierra la mano y luego abre la palma, sin apretar.",
    gesto02: "Acerca el pulgar al índice y vuelve a separarlos suavemente.",
    gesto03: "Cierra la mano, extiende un solo dedo y vuelve a cerrar.",
    gesto04: "Con los dedos estirados y juntos, sepáralos y vuelve a juntarlos.",
    gesto05: "Separa el pulgar y el índice, junta sus puntas formando una pinza y vuelve a separarlas.",
    gesto06: "Estira los dedos, dóblalos lentamente y vuelve a estirarlos.",
    gesto07: "Mantén el antebrazo estable y alterna la flexión y extensión de la muñeca.",
    gesto08: "Cierra los dedos como si agarraras un objeto y luego abre la mano.",
  };

  async function reiniciarDetector(ejercicioId) {
    try {
      await fetch(`/api/ejercicios/${ejercicioId}/reiniciar`, {
        method: "POST",
      });
    } catch (error) {
      console.warn("No se pudo reiniciar el detector:", error);
    }
  }

  async function iniciar(ejercicio) {
    detenerCamara();

    // Los videojuegos conservan su función de respuesta.
    if (!ejercicio.modoMinijuego) {
      callbackMinijuego = null;
    }

    ejercicioActual = ejercicio;
    repeticiones = 0;
    intentos = 0;
    puntos = 0;
    terminando = false;
    inicioSesion = Date.now();

    actualizarMarcador();
    await reiniciarDetector(ejercicio.id);

    mensaje.textContent = "Activa la cámara para comenzar.";
    finalizar.disabled = true;

    document.getElementById("tituloJuego").textContent = ejercicio.nombre;
    document.getElementById("nombreInstruccion").textContent = ejercicio.nombre;
    document.getElementById("descripcionEjercicio").textContent = ejercicio.descripcion;

    const imagenGuia = document.getElementById("imagenGuiaMovimiento");

    if (imagenGuia) {
      imagenGuia.src = `/static/assets/images/${ejercicio.id}.png`;
      imagenGuia.alt = `Ejemplo del movimiento: ${ejercicio.nombre}`;
    }

    document.getElementById("nivelEjercicio").textContent =
      ejercicio.nivel.toUpperCase();

    document.getElementById("pasoMovimiento").textContent =
      pasosMovimiento[ejercicio.id] ||
      "Sigue la indicación y realiza el movimiento suavemente.";

    activar.onclick = iniciarCamara;
  }

  async function iniciarMinijuego(ejercicio, callback) {
    callbackMinijuego = typeof callback === "function" ? callback : null;

    await iniciar({
      ...ejercicio,
      modoMinijuego: true,
    });
  }

  async function iniciarCamara() {
    if (!ejercicioActual || !ejercicioActual.disponible || terminando) return;

    if (repeticiones > 0) {
      repeticiones = 0;
      intentos = 0;
      puntos = 0;
      actualizarMarcador();
      await reiniciarDetector(ejercicioActual.id);
    }

    try {
      flujo = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });

      video.srcObject = flujo;
      await video.play();

      marco.classList.add("en-vivo");
      estadoCamara.classList.add("activa");
      estadoCamara.innerHTML = "<i></i> CÁMARA ACTIVA";

      mensaje.textContent = "Coloca la mano en el centro del recuadro.";
      finalizar.disabled = false;
      activar.disabled = true;

      inicioSesion = Date.now();
      temporizador = window.setInterval(enviarFotograma, 180);

    } catch (error) {
      mensaje.textContent =
        "No se pudo acceder a la cámara. Revisa los permisos del navegador.";
      console.error("Error al iniciar la cámara:", error);
    }
  }

  async function enviarFotograma() {
    if (procesando || video.readyState < 2 || !ejercicioActual) return;

    procesando = true;

    try {
      const ancho = video.videoWidth;
      const alto = video.videoHeight;

      if (!ancho || !alto) return;

      canvas.width = ancho;
      canvas.height = alto;

      contexto.drawImage(video, 0, 0, ancho, alto);

      const imagen = canvas.toDataURL("image/jpeg", 0.62);

      const respuesta = await fetch("/api/detectar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ejercicio_id: ejercicioActual.id,
          imagen,
        }),
      });

      if (!respuesta.ok) {
        throw new Error("El servidor no pudo procesar el fotograma.");
      }

      const datos = await respuesta.json();
      mostrarResultado(datos);

    } catch (error) {
      mensaje.textContent =
        "No se pudo procesar la imagen. Comprueba que el servidor siga activo.";
      console.error(error);

    } finally {
      procesando = false;
    }
  }

  function mostrarResultado(datos) {
    if (!temporizador || terminando) return;

    if (!datos.mano_detectada) {
      mensaje.textContent = datos.resultado.mensaje;
      borrarDibujo();
      return;
    }

    dibujarLandmarks(datos.landmarks || []);

    const resultado = datos.resultado;
    mensaje.textContent = resultado.mensaje;

    if (resultado.repeticion_completada) {
      repeticiones++;
      intentos++;
      puntos += 10;

      actualizarMarcador();
      window.HandMotionAudio?.acierto();
      // Enviar cada movimiento correcto al videojuego activo.
      if (callbackMinijuego) {
        callbackMinijuego({
          repeticiones,
          puntos,
          objetivo,
        });
      }

      if (repeticiones >= objetivo) {
        terminar(true);
      }
    }
  }

  function dibujarLandmarks(puntosMano) {
    contexto.clearRect(0, 0, canvas.width, canvas.height);

    if (puntosMano.length !== 21) return;

    const conexiones = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [5,9],[9,10],[10,11],[11,12],
      [9,13],[13,14],[14,15],[15,16],
      [13,17],[17,18],[18,19],[19,20],
      [0,17],
    ];

    contexto.lineWidth = Math.max(2, canvas.width / 300);
    contexto.strokeStyle = "rgba(85,217,208,.78)";

    conexiones.forEach(([a, b]) => {
      contexto.beginPath();
      contexto.moveTo(
        puntosMano[a][0] * canvas.width,
        puntosMano[a][1] * canvas.height
      );
      contexto.lineTo(
        puntosMano[b][0] * canvas.width,
        puntosMano[b][1] * canvas.height
      );
      contexto.stroke();
    });

    puntosMano.forEach((punto) => {
      contexto.beginPath();
      contexto.arc(
        punto[0] * canvas.width,
        punto[1] * canvas.height,
        Math.max(3, canvas.width / 150),
        0,
        Math.PI * 2
      );
      contexto.fillStyle = "#9bf2db";
      contexto.fill();
    });
  }

  function borrarDibujo() {
    contexto.clearRect(0, 0, canvas.width, canvas.height);
  }

  function actualizarMarcador() {
    document.getElementById("repeticionesJuego").innerHTML =
      `${repeticiones} <small>/ ${objetivo}</small>`;

    document.getElementById("barraRepeticiones").style.width =
      `${Math.min(100, repeticiones / objetivo * 100)}%`;
  }

  async function terminar(metaCumplida = false) {
    if (!ejercicioActual || terminando) return;

    terminando = true;

    const duracionSegundos = inicioSesion
      ? Math.round((Date.now() - inicioSesion) / 1000)
      : 0;

    const eraVideojuego = ejercicioActual.modoMinijuego;

    detenerCamara();
    finalizar.disabled = true;

    if (eraVideojuego) {
      activar.disabled = true;
    }

    try {
      const respuesta = await fetch("/api/sesiones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alias,
          ejercicio_id: ejercicioActual.id,
          repeticiones,
          intentos,
          puntos,
          duracion_segundos: duracionSegundos,
        }),
      });

      if (!respuesta.ok) {
        throw new Error("No se pudo guardar la sesión.");
      }

      mensaje.textContent = metaCumplida
        ? `¡Meta cumplida! Completaste ${objetivo} repeticiones en ${duracionSegundos} s. Tu sesión se guardó en el historial.`
        : "Práctica finalizada. Tu sesión se guardó en el historial local.";

      await window.HandMotionProgreso.actualizar();

    } catch (error) {
      mensaje.textContent =
        "La práctica terminó, pero no se pudo guardar el historial.";
      console.error(error);
    }
  }

  function detenerCamara() {
    if (temporizador) {
      window.clearInterval(temporizador);
    }

    temporizador = null;

    if (flujo) {
      flujo.getTracks().forEach((pista) => pista.stop());
    }

    flujo = null;
    video.srcObject = null;

    marco.classList.remove("en-vivo");
    estadoCamara.classList.remove("activa");
    estadoCamara.innerHTML = "<i></i> CÁMARA INACTIVA";

    activar.disabled = false;
    borrarDibujo();
  }

  finalizar.addEventListener("click", () => terminar(false));
  async function iniciarMinijuego(ejercicio, callback) {
  callbackMinijuego = callback;

  await iniciar({
    ...ejercicio,
    modoMinijuego: true,
  });
}

  return {
    iniciar,
    iniciarMinijuego,
    detenerCamara,
  };
})();
