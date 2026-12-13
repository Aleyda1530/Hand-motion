
/* Videojuegos dinámicos de Hand Motion. */
window.HandMotionVideojuegos = (() => {

  const panel = document.getElementById("panelMinijuego");
  const escenario = document.getElementById("escenarioMinijuego");
  const titulo = document.getElementById("tituloMinijuego");
  const instruccion = document.getElementById("instruccionMinijuego");
  const etiqueta = document.getElementById("etiquetaPuntuacion");
  const puntuacion = document.getElementById("puntuacionMinijuego");
  const mensaje = document.getElementById("mensajeMinijuego");

  let objetivo = 5;   // cambia según el nivel elegido

  const videojuegos = {
    globos: {
      titulo: "¡Explota los globos!",
      instruccion: "Cierra y abre tu mano para explotar los globos.",
      descripcion: "Abre y cierra tu mano para completar esta misión.",
      etiqueta: "GLOBOS EXPLOTADOS",
      objetos: ["🎈", "🎈", "🎈", "🎈", "🎈"],
      mensaje: "¡POP! ¡Has explotado un globo!",
    },

    frutas: {
      titulo: "Atrapa las frutas",
      instruccion: "Junta el pulgar y el índice para recoger una fruta.",
      descripcion: "Utiliza la pinza de tus dedos para recoger las frutas.",
      etiqueta: "FRUTAS RECOGIDAS",
      objetos: ["🍎", "🍊", "🍓", "🍐", "🍇"],
      mensaje: "¡Muy bien! ¡Una fruta más en la canasta!",
    },

    pez: {
      titulo: "Alimenta al pececito",
      instruccion: "Separa y junta tus dedos para darle comida.",
      descripcion: "Ayuda al pececito a conseguir su alimento.",
      etiqueta: "COMIDAS ENTREGADAS",
      objetos: ["🪱", "🦐", "🐛", "🦐", "🪱"],
      mensaje: "¡Ñam! ¡El pececito está feliz!",
    },

    espacio: {
      titulo: "Misión espacial",
      instruccion: "Extiende un dedo para recoger las estrellas.",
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


  /* Reaccionar a una repetición reconocida por la cámara. */
  function realizarAccion() {

    if (!activo || avance >= objetivo) return;

    if (videojuegoActual === "pez") {
      alimentarPececito();
    } else {

      const objeto = escenario.querySelector(
        ".objeto-dinamico:not(.objeto-en-accion)"
      );

      const objetivoActual = objeto || crearObjeto();

      if (objetivoActual) {
        objetivoActual.classList.add("objeto-en-accion");

        if (videojuegoActual === "globos") {
          objetivoActual.classList.add("globo-explotado");
          objetivoActual.textContent = "💥";
        }

        if (videojuegoActual === "frutas") {
          objetivoActual.classList.add("fruta-atrapada");

          const canasta = document.getElementById("canastaFrutas");

          if (canasta) {
            canasta.classList.remove("canasta-brilla");
            void canasta.offsetWidth;
            canasta.classList.add("canasta-brilla");
          }
        }

        if (videojuegoActual === "espacio") {
          objetivoActual.classList.add("estrella-atrapada");

          const cohete = document.getElementById("cohetePersonaje");

          if (cohete) {
            cohete.classList.remove("cohete-impulso");
            void cohete.offsetWidth;
            cohete.classList.add("cohete-impulso");
          }
        }

        objetivoActual.addEventListener("animationend", () => {
          objetivoActual.remove();
        }, { once: true });
      }
    }

    registrarAcierto();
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
      modoMinijuego: true,
    };

    // Conectar el videojuego con el detector real del ejercicio.
    window.HandMotionJuego.iniciarMinijuego(
      ejercicioJuego,
      realizarAccion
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

    videojuegoActual = null;
    avance = 0;
    siguienteObjeto = 0;
  }


  return {
    iniciar,
    detener,
    registrarAcierto,
    nivelDesbloqueado,
    NIVELES,
  };

})();
