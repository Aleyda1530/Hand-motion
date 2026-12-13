
/* Navegación entre pantallas, ejercicios y videojuegos de Hand Motion. */
(() => {

  // Referencias a todas las pantallas de la aplicación.
  const vistas = {
    inicio: document.getElementById("vistaInicio"),
    ejercicios: document.getElementById("vistaEjercicios"),
    juegos: document.getElementById("vistaJuegos"),
    juego: document.getElementById("vistaJuego"),
    progreso: document.getElementById("vistaProgreso"),
  };

  // Información de los ocho ejercicios.
  const ejercicios = [
    {
      id: "gesto01",
      numero: "01",
      nombre: "Abrir y cerrar la mano",
      descripcion: "Tu mano es una flor que se abre y se cierra. 🌸",
      nivel: "Básico",
      disponible: true,
      simbolo: "✋",
    },
    {
      id: "gesto02",
      numero: "02",
      nombre: "Abducción y aducción del pulgar",
      descripcion: "Tu pulgar es una puerta que se abre. 🚪",
      nivel: "Básico",
      disponible: true,
      simbolo: "↔",
    },
    {
      id: "gesto03",
      numero: "03",
      nombre: "Extensión individual de dedos",
      descripcion: "Cada dedito sale a saludar. 👋",
      nivel: "Intermedio",
      disponible: true,
      simbolo: "☝",
    },
    {
      id: "gesto04",
      numero: "04",
      nombre: "Separación y unión de dedos",
      descripcion: "Tus dedos se abren como un abanico. 🖐️",
      nivel: "Intermedio",
      disponible: true,
      simbolo: "✣",
    },
    {
      id: "gesto05",
      numero: "05",
      nombre: "Pinza pulgar–índice",
      descripcion: "Tus dedos son las pinzas de un cangrejo. 🦀",
      nivel: "Intermedio",
      disponible: true,
      simbolo: "◇",
    },
    {
      id: "gesto06",
      numero: "06",
      nombre: "Flexión y extensión de dedos",
      descripcion: "Tus dedos son un gusanito que se estira. 🐛",
      nivel: "Intermedio",
      disponible: true,
      simbolo: "↕",
    },
    {
      id: "gesto07",
      numero: "07",
      nombre: "Flexión y extensión de muñeca",
      descripcion: "Tu muñeca se mueve como una ola. 🌊",
      nivel: "Avanzado",
      disponible: true,
      simbolo: "⌁",
    },
    {
      id: "gesto08",
      numero: "08",
      nombre: "Agarre y liberación",
      descripcion: "Atrapa una pelota invisible. ⚽",
      nivel: "Avanzado",
      disponible: true,
      simbolo: "◎",
    },
  ];

  // Nivel en palabras de niño.
  const nivelesNinos = {
    "Básico": "Fácil ⭐",
    "Intermedio": "Medio ⭐⭐",
    "Avanzado": "Difícil ⭐⭐⭐",
  };

  // Asociación de cada videojuego con su ejercicio.
  const videojuegos = {
    globos: "gesto01",
    frutas: "gesto05",
    pez: "gesto04",
    espacio: "gesto03",
  };

  // Pantalla desde la que se abrió la práctica.
  let origenVistaJuego = "ejercicios";
  let vistaActual = "inicio";


  /* ================================
     ACTUALIZACIÓN DEL PROGRESO
  ================================= */

  function actualizarProgreso() {
    if (
      window.HandMotionProgreso &&
      typeof window.HandMotionProgreso.actualizar === "function"
    ) {
      Promise.resolve(window.HandMotionProgreso.actualizar())
        .catch((error) => {
          console.error("No se pudo actualizar el progreso:", error);
        });
    }
  }


  /* ================================
     NAVEGACIÓN ENTRE PANTALLAS
  ================================= */

  function cambiarVista(nombre) {

    // Comprobar que la pantalla solicitada existe.
    if (!vistas[nombre]) {
      console.error(
        `No se encontró la pantalla: ${nombre}. Revisa su ID en index.html.`
      );
      return;
    }

    // Detener la cámara y cerrar el videojuego al salir de la práctica.
    if (vistaActual === "juego" && nombre !== "juego") {
      window.HandMotionJuego?.detenerCamara();
      window.HandMotionVideojuegos?.detener();
    }

    // Mostrar solamente la pantalla seleccionada.
    Object.entries(vistas).forEach(([clave, vista]) => {
      if (vista) {
        vista.classList.toggle("activa", clave === nombre);
      }
    });

    // Actualizar el botón activo del menú lateral.
    document.querySelectorAll(".menu-enlace").forEach((boton) => {

      const vistaBoton = boton.dataset.vista;

      const activo =
        vistaBoton === nombre ||
        (nombre === "juego" && vistaBoton === origenVistaJuego);

      boton.classList.toggle("activo", activo);
    });

    vistaActual = nombre;

    // Actualizar los candados de nivel al abrir Videojuegos.
    if (nombre === "juegos") {
      pintarNiveles();
    }

    // Actualizar el historial cuando se abre Mi progreso.
    if (nombre === "progreso") {
      actualizarProgreso();
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }


  /* ================================
     CREACIÓN DE TARJETAS
  ================================= */

  function crearTarjetas(contenedor) {

    if (!contenedor) return;

    contenedor.innerHTML = ejercicios.map((ejercicio) => `
      <article class="tarjeta-ejercicio ${ejercicio.disponible ? "disponible" : ""}"
        ${ejercicio.disponible
          ? `data-ejercicio="${ejercicio.id}" tabindex="0" role="button" aria-label="Iniciar ${ejercicio.nombre}"`
          : 'aria-disabled="true"'}>

        <span class="ejercicio-numero">
          HM — ${ejercicio.numero}
        </span>

        <div class="ejercicio-imagen">
          <img
            src="/static/assets/images/${ejercicio.id}.png"
            alt="Ejemplo del movimiento: ${ejercicio.nombre}">
        </div>

        <h3>${ejercicio.nombre}</h3>

        <p>${ejercicio.descripcion}</p>

        <div class="tarjeta-ejercicio-pie">
          <span class="chip-nivel">${nivelesNinos[ejercicio.nivel] || ejercicio.nivel}</span>
          <span class="flecha-ejercicio">↗</span>
        </div>

      </article>
    `).join("");

    // Eventos de las tarjetas.
    contenedor.querySelectorAll("[data-ejercicio]").forEach((tarjeta) => {

      tarjeta.addEventListener("click", () => {
        abrirEjercicio(tarjeta.dataset.ejercicio);
      });

      tarjeta.addEventListener("keydown", (evento) => {
        if (evento.key === "Enter" || evento.key === " ") {
          evento.preventDefault();
          abrirEjercicio(tarjeta.dataset.ejercicio);
        }
      });

    });
  }


  /* ================================
     ABRIR UN EJERCICIO
  ================================= */

  function abrirEjercicio(id) {

    const ejercicio = ejercicios.find((item) => item.id === id);

    if (!ejercicio || !ejercicio.disponible) return;

    if (!window.HandMotionJuego) {
      console.error("No se encontró el módulo HandMotionJuego.");
      return;
    }

    origenVistaJuego = "ejercicios";

    // Limpiar cualquier videojuego anterior.
    window.HandMotionVideojuegos?.detener();

    cambiarVista("juego");

    window.HandMotionJuego.iniciar(ejercicio);
  }


  /* ================================
     ABRIR UN VIDEOJUEGO
  ================================= */

  function abrirVideojuego(id, nivel) {

    const ejercicioId = videojuegos[id];

    const ejercicio = ejercicios.find(
      (item) => item.id === ejercicioId
    );

    if (!ejercicio) {
      console.error(`No se encontró el videojuego: ${id}`);
      return;
    }

    if (!window.HandMotionVideojuegos) {
      console.error("No se encontró el módulo HandMotionVideojuegos.");
      return;
    }

    origenVistaJuego = "juegos";

    cambiarVista("juego");

    window.HandMotionVideojuegos.iniciar(id, ejercicio, nivel);
  }


  /* ================================
     EVENTOS DEL MENÚ
  ================================= */

  document.querySelectorAll(".menu-enlace").forEach((boton) => {

    boton.addEventListener("click", () => {
      cambiarVista(boton.dataset.vista);
    });

  });


  /* ================================
     BOTONES DE NAVEGACIÓN
  ================================= */

  document.querySelectorAll("[data-ir-ejercicios]").forEach((boton) => {

    boton.addEventListener("click", () => {
      cambiarVista("ejercicios");
    });

  });

  // Botones secundarios que también cambian de pantalla.
  document.querySelectorAll("[data-vista]:not(.menu-enlace)").forEach((boton) => {

    boton.addEventListener("click", () => {
      cambiarVista(boton.dataset.vista);
    });

  });


  /* ================================
     BOTONES DE VIDEOJUEGOS
  ================================= */

  document.querySelectorAll(
    "[data-iniciar-minijuego], [data-iniciar-videojuego]"
  ).forEach((boton) => {

    boton.addEventListener("click", () => {

      const id =
        boton.dataset.iniciarVideojuego ||
        boton.dataset.iniciarMinijuego;

      abrirVideojuego(id);

    });

  });


  /* ================================
     NIVELES DE LOS VIDEOJUEGOS
  ================================= */

  // Dibuja los botones de nivel (⭐, ⭐⭐, ⭐⭐⭐ o 🔒) en cada tarjeta de videojuego.
  function pintarNiveles() {
    const modulo = window.HandMotionVideojuegos;
    if (!modulo || !modulo.NIVELES) return;

    document.querySelectorAll(".tarjeta-minijuego").forEach((tarjeta) => {
      const boton = tarjeta.querySelector("[data-iniciar-minijuego]");
      if (!boton) return;

      const id = boton.dataset.iniciarMinijuego;
      const maximo = modulo.nivelDesbloqueado(id);

      let fila = tarjeta.querySelector(".niveles-juego");
      if (!fila) {
        fila = document.createElement("div");
        fila.className = "niveles-juego";
        boton.insertAdjacentElement("beforebegin", fila);
      }

      fila.innerHTML = modulo.NIVELES.map((nivel) => {
        const abierto = nivel.numero <= maximo;
        return `<button class="nivel-juego ${abierto ? "" : "bloqueado"}"
          data-juego="${id}" data-nivel="${nivel.numero}"
          ${abierto ? "" : "disabled"} title="${nivel.meta} movimientos">
          ${abierto ? "⭐".repeat(nivel.numero) : "🔒"} Nivel ${nivel.numero}
        </button>`;
      }).join("");

      boton.textContent = `¡Jugar nivel ${maximo}! →`;
    });
  }

  // Al tocar un nivel desbloqueado, empezar ese nivel.
  document.addEventListener("click", (evento) => {
    const botonNivel = evento.target.closest("[data-juego][data-nivel]");
    if (botonNivel && !botonNivel.disabled) {
      abrirVideojuego(botonNivel.dataset.juego, Number(botonNivel.dataset.nivel));
    }
  });


  /* ================================
     BOTÓN VOLVER
  ================================= */

  const botonVolver = document.getElementById("volverEjercicios");

  if (botonVolver) {

    botonVolver.addEventListener("click", () => {

      window.HandMotionJuego?.detenerCamara();
      window.HandMotionVideojuegos?.detener();

      // Regresar a la sección desde la que se inició.
      cambiarVista(origenVistaJuego);

    });

  }


  /* ================================
     BOTÓN DE SONIDO
  ================================= */

  const botonSonido = document.getElementById("botonSonido");

  if (botonSonido) {

    botonSonido.addEventListener("click", (evento) => {

      const silenciado = window.HandMotionAudio.alternar();

      evento.currentTarget.textContent = silenciado ? "♫̸" : "♫";

      evento.currentTarget.title = silenciado
        ? "Activar sonido"
        : "Silenciar sonido";

    });

  }


  /* ================================
     INICIALIZACIÓN
  ================================= */

  // Crear las tarjetas de los ocho ejercicios.
  crearTarjetas(document.getElementById("rejillaEjercicios"));

  crearTarjetas(document.getElementById("rejillaEjerciciosCompleta"));

  // Comprobar que las pantallas principales existan.
  Object.entries(vistas).forEach(([nombre, vista]) => {

    if (!vista) {
      console.warn(
        `La pantalla "${nombre}" no existe. Revisa su sección en index.html.`
      );
    }

  });

  // Dibujar los niveles de los videojuegos.
  pintarNiveles();

  // Cargar el progreso inicial.
  actualizarProgreso();

})();
