
/* Videojuegos dinámicos de Hand Motion. */
window.HandMotionVideojuegos = (() => {

  const panel = document.getElementById("panelMinijuego");
  const escenario = document.getElementById("escenarioMinijuego");
  const titulo = document.getElementById("tituloMinijuego");
  const instruccion = document.getElementById("instruccionMinijuego");
  const etiqueta = document.getElementById("etiquetaPuntuacion");
  const puntuacion = document.getElementById("puntuacionMinijuego");
  const mensaje = document.getElementById("mensajeMinijuego");

  // Lugares donde se muestra el juego: encima de la cámara mientras se juega.
  const marcoCamara = document.getElementById("marcoCamara");
  const layoutJuego = document.querySelector(".juego-layout");
  const marcadorMinijuego = panel.querySelector(".marcador-minijuego");

  // Mover el escenario encima del video, para que el niño se vea jugando.
  function ponerJuegoEnCamara() {
    if (!marcoCamara || !layoutJuego) return;
    marcoCamara.appendChild(escenario);
    layoutJuego.classList.add("juego-en-camara");
  }

  // Devolver el escenario a su lugar original del panel.
  function quitarJuegoDeCamara() {
    if (!layoutJuego) return;
    panel.insertBefore(escenario, marcadorMinijuego);
    layoutJuego.classList.remove("juego-en-camara");
  }

  let objetivo = 5;   // cambia según el nivel elegido

  const videojuegos = {
    globos: {
      titulo: "¡Explota los globos!",
      instruccion: "Lleva tu mano a un globo y ciérrala para reventarlo.",
      pista: "¡Acerca tu mano a un globo!",
      descripcion: "Abre y cierra tu mano para completar esta misión.",
      etiqueta: "GLOBOS EXPLOTADOS",
      objetos: ["🎈", "🎈", "🎈", "🎈", "🎈"],
      mensaje: "¡POP! ¡Has explotado un globo!",
    },

    frutas: {
      titulo: "Atrapa las frutas",
      instruccion: "Lleva tu mano a una fruta y haz la pinza para atraparla.",
      pista: "¡Acerca tu mano a una fruta!",
      descripcion: "Utiliza la pinza de tus dedos para recoger las frutas.",
      etiqueta: "FRUTAS RECOGIDAS",
      objetos: ["🍎", "🍊", "🍓", "🍐", "🍇"],
      mensaje: "¡Muy bien! ¡Una fruta más en la canasta!",
    },

    pez: {
      titulo: "Alimenta al pececito",
      instruccion: "Lleva tu mano al pececito y abre y junta tus dedos para darle comida.",
      pista: "¡Acerca tu mano al pececito!",
      descripcion: "Ayuda al pececito a conseguir su alimento.",
      etiqueta: "COMIDAS ENTREGADAS",
      objetos: ["🪱", "🦐", "🐛", "🦐", "🪱"],
      mensaje: "¡Ñam! ¡El pececito está feliz!",
    },

    espacio: {
      titulo: "Misión espacial",
      instruccion: "Lleva tu mano a una estrella y saca un dedito para atraparla.",
      pista: "¡Acerca tu mano a una estrella!",
      descripcion: "Extiende un dedo cada vez para recoger estrellas.",
      etiqueta: "ESTRELLAS RECOGIDAS",
      objetos: ["⭐", "🌟", "✨", "⭐", "🌟"],
      mensaje: "¡Estrella conseguida! ¡Sigue explorando!",
    },
  };

  // Niveles de cada videojuego: movimientos a lograr y velocidad de los objetos.
  const NIVELES = [
    { numero: 1, meta: 3, velocidad: 1.3 },   // más lento, para aprender
    { numero: 2, meta: 5, velocidad: 1 },
    { numero: 3, meta: 8, velocidad: 0.7 },   // los objetos caen más rápido
  ];
  const CLAVE_GUARDADO = "handmotion-niveles";

  // El avance se guarda en el navegador para seguir desde ahí la próxima vez.
  function leerDesbloqueados() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE_GUARDADO)) || {};
    } catch (error) {
      return {};
    }
  }

  function nivelDesbloqueado(id) {
    return Math.min(NIVELES.length, leerDesbloqueados()[id] || 1);
  }

  function desbloquear(id, numero) {
    const datos = leerDesbloqueados();
    if ((datos[id] || 1) < numero) {
      datos[id] = numero;
      try {
        localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(datos));
      } catch (error) {
        console.warn("No se pudo guardar el nivel:", error);
      }
    }
  }

  let nivelActual = NIVELES[1];
  let ejercicioBase = null;
  let videojuegoActual = null;
  let avance = 0;
  let temporizadorObjetos = null;
  let activo = false;
  let siguienteObjeto = 0;


  /* Crear el escenario de cada videojuego. */
  function prepararEscenario(id) {

    escenario.className = `escenario-minijuego escena-${id}`;

    if (id === "globos") {
      escenario.innerHTML = `
        <div class="decoracion-escena nube nube-uno">☁️</div>
        <div class="decoracion-escena nube nube-dos">☁️</div>
        <div class="texto-escena">¡HAZ POP!</div>
        <div class="elementos-dinamicos" id="elementosDinamicos"></div>
        <div class="suelo-escena"></div>
      `;
    }

    if (id === "frutas") {
      escenario.innerHTML = `
        <div class="texto-escena">¡LLENA TU CANASTA!</div>
        <div class="elementos-dinamicos" id="elementosDinamicos"></div>
        <div class="canasta-frutas" id="canastaFrutas">🧺</div>
        <div class="suelo-escena"></div>
      `;
    }

    if (id === "pez") {
      escenario.innerHTML = `
        <div class="texto-escena">¡EL PECECITO TIENE HAMBRE!</div>
        <div class="decoracion-escena burbuja-bonita burbuja-uno">🫧</div>
        <div class="decoracion-escena burbuja-bonita burbuja-dos">🫧</div>
        <div class="elementos-dinamicos" id="elementosDinamicos"></div>
        <div class="pez-personaje" id="pezPersonaje">🐠</div>
        <div class="suelo-marino">🪸　🪸　🪸</div>
      `;
    }

    if (id === "espacio") {
      escenario.innerHTML = `
        <div class="texto-escena">¡RECOGE LAS ESTRELLAS!</div>
        <div class="elementos-dinamicos" id="elementosDinamicos"></div>
        <div class="cohete-personaje" id="cohetePersonaje">🚀</div>
        <div class="suelo-escena"></div>
      `;
    }
  }


  /* Crear un objeto que cae en el escenario. */
  function crearObjeto() {

    if (!activo || videojuegoActual === "pez") return null;

    const contenedor = document.getElementById("elementosDinamicos");
    if (!contenedor) return null;

    const datos = videojuegos[videojuegoActual];
    const objeto = document.createElement("div");

    const indice = siguienteObjeto % datos.objetos.length;
    siguienteObjeto++;

    objeto.classList.add("objeto-dinamico");

    if (videojuegoActual === "globos") {
      objeto.classList.add("globo-cayendo");
    } else if (videojuegoActual === "frutas") {
      objeto.classList.add("fruta-cayendo");
    } else {
      objeto.classList.add("estrella-cayendo");
    }

    objeto.textContent = datos.objetos[indice];
    objeto.dataset.indice = indice;

    objeto.style.left = `${7 + Math.random() * 82}%`;
    objeto.style.setProperty(
      "--duracion-caida",
      `${(3.5 + Math.random() * 2.5) * nivelActual.velocidad}s`
    );

    objeto.addEventListener("animationend", () => {
      if (objeto.parentElement) objeto.remove();
    });

    contenedor.appendChild(objeto);

    return objeto;
  }


  /* Crear comida para el pececito. */
  function alimentarPececito() {

    const contenedor = document.getElementById("elementosDinamicos");
    const pez = document.getElementById("pezPersonaje");

    if (!contenedor || !pez) return;

    const indice = avance % videojuegos.pez.objetos.length;
    const comida = document.createElement("div");

    comida.className = "comida-pez";
    comida.textContent = videojuegos.pez.objetos[indice];

    comida.style.left = `${40 + Math.random() * 25}%`;

    contenedor.appendChild(comida);

    pez.classList.remove("pez-comiendo");
    void pez.offsetWidth;
    pez.classList.add("pez-comiendo");

    comida.addEventListener("animationend", () => {
      comida.remove();
    });

    // Crear burbujas cuando el pececito come.
    crearBurbujas(contenedor);
  }


  /* Efecto de burbujas del videojuego acuático. */
  function crearBurbujas(contenedor) {

    for (let i = 0; i < 4; i++) {

      const burbuja = document.createElement("span");

      burbuja.className = "burbuja-acierto";
      burbuja.textContent = "🫧";
      burbuja.style.left = `${60 + Math.random() * 20}%`;
      burbuja.style.animationDelay = `${i * 0.12}s`;

      contenedor.appendChild(burbuja);

      burbuja.addEventListener("animationend", () => {
        burbuja.remove();
      });
    }
  }


  /* ==========================================================
     LA MANO DEL NIÑO DENTRO DEL JUEGO
     La cámara envía la posición de la palma en cada fotograma.
     El objeto más cercano a la mano se marca con un aro, y al
     hacer el gesto se revienta / atrapa justo ese objeto.
     ========================================================== */

  const RADIO_ALCANCE = 0.25;   // qué tan cerca debe estar la mano (fracción del ancho)
  let posicionMano = null;      // { x, y } en píxeles dentro del escenario
  let objetoCercano = null;

  // Círculo que sigue a la mano del niño sobre la cámara.
  function obtenerCursor() {
    let cursor = escenario.querySelector(".cursor-mano");
    if (!cursor) {
      cursor = document.createElement("div");
      cursor.className = "cursor-mano";
      escenario.appendChild(cursor);
    }
    return cursor;
  }

  // Centro de un elemento, en píxeles dentro del escenario.
  function centroDe(elemento) {
    const caja = elemento.getBoundingClientRect();
    const base = escenario.getBoundingClientRect();
    return {
      x: caja.left - base.left + caja.width / 2,
      y: caja.top - base.top + caja.height / 2,
    };
  }

  // Objetos que se pueden tocar en este juego.
  function objetosTocables() {
    if (videojuegoActual === "pez") {
      const pez = document.getElementById("pezPersonaje");
      return pez ? [pez] : [];
    }
    return [...escenario.querySelectorAll(".objeto-dinamico:not(.objeto-en-accion)")];
  }

  // Llamada por juego.js en cada fotograma con la palma (0 a 1) o null si no hay mano.
  function moverMano(palma) {
    if (!activo) return;
    const cursor = obtenerCursor();

    if (!palma) {
      posicionMano = null;
      cursor.classList.remove("visible");
      marcarCercano(null);
      return;
    }

    const base = escenario.getBoundingClientRect();
    posicionMano = { x: palma.x * base.width, y: palma.y * base.height };
    cursor.style.left = `${posicionMano.x}px`;
    cursor.style.top = `${posicionMano.y}px`;
    cursor.classList.add("visible");

    // Buscar el objeto más cercano dentro del alcance.
    const alcance = RADIO_ALCANCE * base.width;
    let mejor = null;
    let menorDistancia = Infinity;
    objetosTocables().forEach((objeto) => {
      const c = centroDe(objeto);
      const distancia = Math.hypot(c.x - posicionMano.x, c.y - posicionMano.y);
      if (distancia < alcance && distancia < menorDistancia) {
        mejor = objeto;
        menorDistancia = distancia;
      }
    });
    marcarCercano(mejor);
  }

  function marcarCercano(objeto) {
    if (objetoCercano && objetoCercano !== objeto) objetoCercano.classList.remove("objeto-cerca");
    objetoCercano = objeto;
    if (objeto) objeto.classList.add("objeto-cerca");
    obtenerCursor().classList.toggle("tocando", Boolean(objeto));
  }

  // Detener la caída de un objeto justo donde está, para animarlo desde ahí.
  function congelar(objeto) {
    const c = centroDe(objeto);
    const caja = objeto.getBoundingClientRect();
    objeto.style.animation = "none";
    objeto.style.transform = "none";
    objeto.style.left = `${c.x - caja.width / 2}px`;
    objeto.style.top = `${c.y - caja.height / 2}px`;
    objeto.classList.remove("objeto-cerca");
    objeto.classList.add("objeto-en-accion");
    return c;
  }

  // Texto corto que aparece donde ocurrió la acción ("¡POP!", "+1").
  function mostrarTextoAccion(texto, punto) {
    const etiqueta = document.createElement("div");
    etiqueta.className = "texto-accion";
    etiqueta.textContent = texto;
    etiqueta.style.left = `${punto.x}px`;
    etiqueta.style.top = `${punto.y}px`;
    escenario.appendChild(etiqueta);
    etiqueta.addEventListener("animationend", () => etiqueta.remove());
  }

  // Mover un objeto hasta otro elemento (canasta o cohete) y desaparecerlo.
  function llevarA(objeto, destino) {
    const desde = centroDe(objeto);
    const hasta = destino ? centroDe(destino) : { x: desde.x, y: desde.y + 200 };
    objeto.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: `translate(${hasta.x - desde.x}px, ${hasta.y - desde.y}px) scale(.3)`, opacity: .2 },
      ],
      { duration: 550, easing: "ease-in", fill: "forwards" }
    ).finished.then(() => objeto.remove());
  }

  /* Reaccionar a una repetición reconocida por la cámara.
     Devuelve true si el movimiento sirvió (la mano estaba cerca de algo). */
  function realizarAccion() {

    if (!activo || avance >= objetivo) return false;

    const objeto = objetoCercano;

    // Hizo el gesto, pero lejos de los objetos: se le indica qué hacer.
    if (!objeto || !objeto.isConnected) {
      mensaje.textContent = videojuegos[videojuegoActual].pista;
      return false;
    }

    if (videojuegoActual === "pez") {
      alimentarPececito();
      sonido("gluglu");
    } else {
      const punto = congelar(objeto);

      if (videojuegoActual === "globos") {
        objeto.textContent = "💥";
        objeto.animate(
          [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.9)", opacity: 0 }],
          { duration: 380, easing: "ease-out", fill: "forwards" }
        ).finished.then(() => objeto.remove());
        mostrarTextoAccion("¡POP!", punto);
        sonido("pop");
      }

      if (videojuegoActual === "frutas") {
        const canasta = document.getElementById("canastaFrutas");
        llevarA(objeto, canasta);
        mostrarTextoAccion("+1", punto);
        sonido("fruta");
        if (canasta) {
          canasta.classList.remove("canasta-brilla");
          void canasta.offsetWidth;
          canasta.classList.add("canasta-brilla");
        }
      }

      if (videojuegoActual === "espacio") {
        const cohete = document.getElementById("cohetePersonaje");
        llevarA(objeto, cohete);
        mostrarTextoAccion("+1", punto);
        sonido("estrella");
        if (cohete) {
          cohete.classList.remove("cohete-impulso");
          void cohete.offsetWidth;
          cohete.classList.add("cohete-impulso");
        }
      }
    }

    marcarCercano(null);
    registrarAcierto();
    return true;
  }


  /* ==========================================================
     SONIDOS DE CADA JUEGO (se generan con Web Audio, sin archivos)
     ========================================================== */
  let contextoSonido = null;

  function sonido(tipo) {
    if (window.HandMotionAudio?.estaSilenciado()) return;
    try {
      contextoSonido ||= new (window.AudioContext || window.webkitAudioContext)();
    } catch (error) {
      return;
    }
    const ctx = contextoSonido;
    const ahora = ctx.currentTime;

    // Un tono corto con subida o bajada de frecuencia.
    function tono(forma, desde, hasta, inicio, duracion, volumen = 0.25) {
      const osc = ctx.createOscillator();
      const gan = ctx.createGain();
      osc.type = forma;
      osc.frequency.setValueAtTime(desde, ahora + inicio);
      osc.frequency.exponentialRampToValueAtTime(hasta, ahora + inicio + duracion);
      gan.gain.setValueAtTime(volumen, ahora + inicio);
      gan.gain.exponentialRampToValueAtTime(0.001, ahora + inicio + duracion);
      osc.connect(gan).connect(ctx.destination);
      osc.start(ahora + inicio);
      osc.stop(ahora + inicio + duracion + 0.02);
    }

    if (tipo === "pop") {
      // Ruido muy corto (el "reventón") + un tono que cae.
      const largo = Math.floor(ctx.sampleRate * 0.12);
      const buffer = ctx.createBuffer(1, largo, ctx.sampleRate);
      const datos = buffer.getChannelData(0);
      for (let i = 0; i < largo; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / largo) ** 3;
      const ruido = ctx.createBufferSource();
      const filtro = ctx.createBiquadFilter();
      const gan = ctx.createGain();
      ruido.buffer = buffer;
      filtro.type = "bandpass";
      filtro.frequency.value = 1400;
      gan.gain.value = 0.9;
      ruido.connect(filtro).connect(gan).connect(ctx.destination);
      ruido.start(ahora);
      tono("sine", 600, 110, 0, 0.12, 0.3);
    }

    if (tipo === "gluglu") {
      // Tres burbujitas que suben.
      [0, 0.13, 0.26].forEach((inicio) => tono("sine", 280, 950, inicio, 0.09, 0.22));
    }

    if (tipo === "fruta") {
      // "¡Ñam!": mordisco crujiente + dos notas alegres.
      const largo = Math.floor(ctx.sampleRate * 0.07);
      const buffer = ctx.createBuffer(1, largo, ctx.sampleRate);
      const datos = buffer.getChannelData(0);
      for (let i = 0; i < largo; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / largo) ** 2;
      const mordida = ctx.createBufferSource();
      const filtro = ctx.createBiquadFilter();
      const gan = ctx.createGain();
      mordida.buffer = buffer;
      filtro.type = "highpass";
      filtro.frequency.value = 2500;
      gan.gain.value = 0.6;
      mordida.connect(filtro).connect(gan).connect(ctx.destination);
      mordida.start(ahora);
      tono("square", 660, 660, 0.06, 0.12, 0.12);
      tono("square", 990, 990, 0.17, 0.18, 0.12);
    }

    if (tipo === "estrella") {
      // Campanitas mágicas que suben y brillan.
      [784, 1046, 1318, 1568, 2093].forEach((f, i) => {
        tono("sine", f, f, i * 0.06, 0.35, 0.28);
        tono("triangle", f * 2, f * 2, i * 0.06, 0.2, 0.06);
      });
    }

    if (tipo === "nivel") {
      [523, 659, 784, 1046].forEach((f, i) => tono("triangle", f, f, i * 0.12, 0.3, 0.18));
    }
  }


  /* Actualizar puntuación y comprobar la misión. */
  function registrarAcierto() {

    avance++;

    puntuacion.textContent = `${avance} / ${objetivo}`;

    mensaje.textContent = avance >= objetivo
      ? "¡MISIÓN COMPLETADA! ¡LO HICISTE INCREÍBLE! 🏆"
      : videojuegos[videojuegoActual].mensaje;

    if (avance >= objetivo) {
      activo = false;

      // Desbloquear el siguiente nivel, si existe.
      const siguiente = NIVELES[nivelActual.numero];
      if (siguiente) {
        desbloquear(videojuegoActual, siguiente.numero);
        mensaje.textContent = `¡NIVEL ${nivelActual.numero} SUPERADO! 🏆 ¡Desbloqueaste el nivel ${siguiente.numero}!`;
        mostrarBotonSiguiente(videojuegoActual, siguiente.numero);
      } else {
        mensaje.textContent = "¡COMPLETASTE TODOS LOS NIVELES! ¡ERES UN CAMPEÓN! 🏆";
      }

      if (temporizadorObjetos) {
        window.clearInterval(temporizadorObjetos);
        temporizadorObjetos = null;
      }

      panel.classList.add("mision-completada");
      sonido("nivel");
      crearCelebracion();
    }
  }


  /* Botón para pasar directo al siguiente nivel. */
  function mostrarBotonSiguiente(id, numero) {
    const boton = document.createElement("button");
    boton.className = "boton-jugar boton-siguiente-nivel";
    boton.textContent = `¡Jugar nivel ${numero}! ▶`;
    boton.addEventListener("click", () => iniciar(id, ejercicioBase, numero));
    mensaje.insertAdjacentElement("afterend", boton);
  }


  /* Efecto visual final. */
  function crearCelebracion() {

    const celebracion = document.createElement("div");

    celebracion.className = "celebracion-videojuego";
    celebracion.textContent = "🎉 ⭐ 🎊 🏆 ⭐ 🎉";

    escenario.appendChild(celebracion);

    if (window.HandMotionAudio) {
      window.HandMotionAudio.acierto();
    }
  }


  /* Iniciar el videojuego elegido. */
  function iniciar(id, ejercicio, numeroNivel) {

    detener();

    if (!videojuegos[id] || !ejercicio) {
      console.error("No se encontró el videojuego seleccionado.");
      return;
    }

    // Elegir el nivel: el pedido, sin pasar del último desbloqueado.
    const maximo = nivelDesbloqueado(id);
    nivelActual = NIVELES[Math.min(numeroNivel || maximo, maximo) - 1];
    objetivo = nivelActual.meta;
    ejercicioBase = ejercicio;

    videojuegoActual = id;
    avance = 0;
    siguienteObjeto = 0;
    activo = true;

    titulo.textContent = `${videojuegos[id].titulo} · Nivel ${nivelActual.numero}`;
    instruccion.textContent = videojuegos[id].instruccion;
    etiqueta.textContent = videojuegos[id].etiqueta;
    puntuacion.textContent = `0 / ${objetivo}`;
    mensaje.textContent = "¡Activa la cámara y comienza la misión!";

    prepararEscenario(id);

    panel.hidden = false;
    panel.classList.remove("mision-completada");
    ponerJuegoEnCamara();

    // Aparición continua de objetos en los videojuegos correspondientes.
    if (id === "globos" || id === "frutas" || id === "espacio") {

      crearObjeto();
      crearObjeto();

      const intervalo = (id === "espacio" ? 750 : 1050) * nivelActual.velocidad;

      temporizadorObjetos = window.setInterval(() => {

        if (!activo) return;

        const cantidad = escenario.querySelectorAll(
          ".objeto-dinamico:not(.objeto-en-accion)"
        ).length;

        if (cantidad < 6) crearObjeto();

      }, intervalo);
    }

    const ejercicioJuego = {
      ...ejercicio,
      nombre: videojuegos[id].titulo,
      descripcion: videojuegos[id].descripcion,
      meta: objetivo,
      instruccionVoz: videojuegos[id].instruccion,
      nivelJuego: nivelActual.numero,
      modoMinijuego: true,
    };

    // Conectar el videojuego con el detector real del ejercicio.
    window.HandMotionJuego.iniciarMinijuego(
      ejercicioJuego,
      realizarAccion,
      moverMano
    );
  }


  /* Detener y limpiar el escenario. */
  function detener() {

    activo = false;

    if (temporizadorObjetos) {
      window.clearInterval(temporizadorObjetos);
      temporizadorObjetos = null;
    }

    panel.hidden = true;
    panel.classList.remove("mision-completada");
    panel.querySelectorAll(".boton-siguiente-nivel").forEach((boton) => boton.remove());

    escenario.innerHTML = "";
    escenario.className = "escenario-minijuego";
    quitarJuegoDeCamara();

    videojuegoActual = null;
    avance = 0;
    siguienteObjeto = 0;
    posicionMano = null;
    objetoCercano = null;
  }


  return {
    iniciar,
    detener,
    registrarAcierto,
    nivelDesbloqueado,
    NIVELES,
  };

})();
