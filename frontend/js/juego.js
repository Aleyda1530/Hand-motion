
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
  let callbackManoMinijuego = null;   // recibe la posición de la mano en los videojuegos

  let objetivo = 5;   // los videojuegos lo cambian según su nivel
  const alias = "Invitado";

  // Instrucción del paso 02 de la guía para cada ejercicio.
  const pasosMovimiento = {
    gesto01: "¡Abre la mano y haz un puño! ✊",
    gesto02: "¡Abre tu pulgar como una puerta! 🚪",
    gesto03: "¡Saca un dedito a la vez! ☝️",
    gesto04: "¡Abre los dedos como abanico! 🖐️",
    gesto05: "¡Haz una pinza de cangrejo! 🦀",
    gesto06: "¡Estira y dobla los dedos! 🐛",
    gesto07: "¡Mueve tu muñeca arriba y abajo! 🌊",
    gesto08: "¡Agarra una pelota invisible! ⚽",
  };

  // Nivel en palabras de niño.
  const nivelesNinos = {
    "Básico": "FÁCIL ⭐",
    "Intermedio": "MEDIO ⭐⭐",
    "Avanzado": "DIFÍCIL ⭐⭐⭐",
  };

  // ---------- Voz: el juego lee las instrucciones en voz alta ----------
  let vozEspanol = null;
  // Voces femeninas, suaves y cálidas, en orden de preferencia.
  // Las "Mejorada"/"Premium"/"Enhanced" de la Mac suenan mucho más naturales.
  const VOCES_PREFERIDAS = [
    "paulina", "flo", "sandy", "shelley", "marisol", "angélica", "angelica",
    "mónica", "monica", "soledad", "google español de estados unidos",
    "google español", "dalia", "elvira", "paloma", "sabina", "helena", "laura",
  ];
  function puntajeVoz(voz) {
    const nombre = voz.name.toLowerCase();
    let puntos = 0;
    const posicion = VOCES_PREFERIDAS.findIndex((v) => nombre.includes(v));
    if (posicion >= 0) puntos += 100 - posicion * 5;
    if (/mejorad|premium|enhanced|natural/.test(nombre)) puntos += 60;
    if (voz.lang === "es-MX" || voz.lang === "es-US") puntos += 20;
    if (/eddy|reed|rocko|grandpa|abuelo|jorge|diego|juan|carlos|raul|raúl|pablo|alvaro|álvaro|gerardo|jorge|tomas|tomás/.test(nombre)) puntos -= 80;
    return puntos;
  }
  function elegirVoz() {
    const voces = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("es"));
    voces.sort((a, b) => puntajeVoz(b) - puntajeVoz(a));
    vozEspanol = voces[0] || null;
    if (vozEspanol) console.log("Voz elegida:", vozEspanol.name, vozEspanol.lang);
  }
  if ("speechSynthesis" in window) {
    elegirVoz();
    window.speechSynthesis.onvoiceschanged = elegirVoz;
  }

  function hablar(texto) {
    if (!("speechSynthesis" in window)) return;
    if (window.HandMotionAudio?.estaSilenciado()) return;   // respeta el botón de sonido
    // Quitar emojis para que la voz no los lea en voz alta.
    const limpio = texto.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
    if (!limpio) return;
    window.speechSynthesis.cancel();                          // corta la frase anterior
    const frase = new SpeechSynthesisUtterance(limpio);
    frase.lang = vozEspanol ? vozEspanol.lang : "es-ES";
    if (vozEspanol) frase.voice = vozEspanol;
    frase.rate = 0.85;   // más despacito, para niños
    frase.pitch = 1.3;   // más agudo, alegre e infantil
    window.speechSynthesis.speak(frase);
  }

  function leerInstruccion() {
    if (!ejercicioActual) return;
    const instruccion = ejercicioActual.instruccionVoz
      || pasosMovimiento[ejercicioActual.id]
      || "¡Imita el movimiento!";
    hablar(`${ejercicioActual.nombre}. ${instruccion}`);
  }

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
      callbackManoMinijuego = null;
    }

    ejercicioActual = ejercicio;
    objetivo = ejercicio.meta || 5;
    repeticiones = 0;
    intentos = 0;
    puntos = 0;
    terminando = false;
    inicioSesion = Date.now();

    actualizarMarcador();
    await reiniciarDetector(ejercicio.id);

    mensaje.textContent = "¡Toca el botón verde para empezar!";
    finalizar.disabled = true;

    document.getElementById("tituloJuego").textContent = ejercicio.nombre;
    document.getElementById("nombreInstruccion").textContent = ejercicio.nombre;
    document.getElementById("descripcionEjercicio").textContent = ejercicio.descripcion;

    const imagenGuia = document.getElementById("imagenGuiaMovimiento");

    if (imagenGuia) {
      imagenGuia.src = `/static/assets/images/${ejercicio.id}.png`;
      imagenGuia.alt = `Ejemplo del movimiento: ${ejercicio.nombre}`;
    }

    // En los videojuegos se muestra su nivel (1, 2 o 3); en los ejercicios, su dificultad.
    document.getElementById("nivelEjercicio").textContent = ejercicio.nivelJuego
      ? `NIVEL ${ejercicio.nivelJuego} ${"⭐".repeat(ejercicio.nivelJuego)}`
      : nivelesNinos[ejercicio.nivel] || ejercicio.nivel.toUpperCase();

    document.getElementById("pasoMovimiento").textContent =
      pasosMovimiento[ejercicio.id] ||
      "¡Imita el movimiento!";

    activar.onclick = iniciarCamara;
    leerInstruccion();
  }

  async function iniciarMinijuego(ejercicio, callback, alMoverMano) {
    callbackMinijuego = typeof callback === "function" ? callback : null;
    callbackManoMinijuego = typeof alMoverMano === "function" ? alMoverMano : null;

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
      estadoCamara.innerHTML = "<i></i> ¡TE ESTOY VIENDO!";

      mensaje.textContent = "¡Pon tu mano en el cuadro! ✋";
      hablar("¡Pon tu mano en el cuadro!");
      finalizar.disabled = false;
      activar.disabled = true;

      inicioSesion = Date.now();
      temporizador = window.setInterval(enviarFotograma, 180);

    } catch (error) {
      mensaje.textContent =
        "¡Uy! No podemos ver la cámara. Pide ayuda a un adulto. 🙋";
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
        "¡Uy! Algo falló. Pide ayuda a un adulto. 🙋";
      console.error(error);

    } finally {
      procesando = false;
    }
  }

  function mostrarResultado(datos) {
    if (!temporizador || terminando) return;

    if (!datos.mano_detectada) {
      mensaje.textContent = "¿Dónde está tu mano? 👀";
      borrarDibujo();
      callbackManoMinijuego?.(null);
      return;
    }

    const puntosMano = datos.landmarks || [];
    dibujarLandmarks(puntosMano);

    // En los videojuegos: enviar la posición de la palma (punto 9).
    // El video se ve como espejo, por eso x = 1 - x.
    if (callbackManoMinijuego) {
      callbackManoMinijuego(puntosMano.length === 21
        ? { x: 1 - puntosMano[9][0], y: puntosMano[9][1] }
        : null);
    }

    const resultado = datos.resultado;
    mensaje.textContent = resultado.mensaje;

    if (resultado.repeticion_completada) {

      // En los videojuegos, el movimiento solo cuenta si la mano estaba
      // cerca de un globo, fruta, estrella o del pececito.
      if (callbackMinijuego) {
        const sirvio = callbackMinijuego({ repeticiones, puntos, objetivo });
        if (!sirvio) return;
      }

      repeticiones++;
      intentos++;
      puntos += 10;

      actualizarMarcador(true);
      if (!ejercicioActual.modoMinijuego) {
        window.HandMotionAudio?.acierto();   // los videojuegos tienen sus propios sonidos
      }
      celebrar(repeticiones >= objetivo);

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

  // Dibuja una estrella por repetición: llenas las logradas y vacías las que faltan.
  function actualizarMarcador(nuevaEstrella = false) {
    const marcador = document.getElementById("repeticionesJuego");
    marcador.innerHTML = Array.from({ length: objetivo }, (_, i) => {
      const llena = i < repeticiones ? "llena" : "";
      const nueva = nuevaEstrella && i === repeticiones - 1 ? "nueva" : "";
      return `<span class="estrella ${llena} ${nueva}">★</span>`;
    }).join("");
    marcador.classList.toggle("completo", repeticiones >= objetivo);
    marcador.setAttribute("aria-label", `${repeticiones} de ${objetivo} estrellas`);

    document.getElementById("barraRepeticiones").style.width =
      `${Math.min(100, repeticiones / objetivo * 100)}%`;
  }

  // Celebración sobre la cámara: mensaje grande y lluvia de confeti.
  const frasesExito = ["¡Muy bien!", "¡Genial!", "¡Súper!", "¡Excelente!", "¡Bien hecho!"];
  const coloresConfeti = ["#55d9d0", "#a99af7", "#ffd23f", "#ff8fab", "#8ad9b1"];

  function celebrar(final = false) {
    const capa = document.createElement("div");
    capa.className = final ? "celebracion final" : "celebracion";
    const texto = final ? "¡Lo lograste!" : frasesExito[Math.floor(Math.random() * frasesExito.length)];
    const cantidad = final ? 24 : 10;
    let confeti = "";
    for (let i = 0; i < cantidad; i++) {
      const color = coloresConfeti[i % coloresConfeti.length];
      const izquierda = Math.random() * 95;
      const retraso = Math.random() * 0.4;
      const giro = Math.round(Math.random() * 360);
      confeti += `<span class="confeti" style="left:${izquierda}%; animation-delay:${retraso}s; --giro:${giro}deg; background:${color}"></span>`;
    }
    capa.innerHTML = `<div class="celebracion-texto">${texto}</div>${confeti}`;
    marco.appendChild(capa);
    hablar(final ? `¡Lo lograste! Hiciste ${objetivo} de ${objetivo}.` : texto);
    setTimeout(() => capa.remove(), final ? 3000 : 1600);

    // Al completar las 5, el sonido de acierto suena 3 veces como una melodía.
    if (final && !ejercicioActual?.modoMinijuego) {
      [250, 500].forEach((ms) => setTimeout(() => window.HandMotionAudio?.acierto(), ms));
    }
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
        ? `¡Lo lograste! 🎉 Hiciste ${objetivo} de ${objetivo} en ${duracionSegundos} segundos.`
        : "¡Bien jugado! Guardamos tu partida. 👍";

      await window.HandMotionProgreso.actualizar();

    } catch (error) {
      mensaje.textContent =
        "¡Terminaste! Pero no pudimos guardar tu partida.";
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
    estadoCamara.innerHTML = "<i></i> CÁMARA APAGADA";

    activar.disabled = false;
    borrarDibujo();
  }

  finalizar.addEventListener("click", () => terminar(false));
  document.getElementById("botonEscuchar")?.addEventListener("click", leerInstruccion);

  return {
    iniciar,
    iniciarMinijuego,
    detenerCamara,
  };
})();
