/* Navegación entre pantallas y creación de tarjetas de ejercicios. */
(() => {
  const vistas = {
    inicio: document.getElementById("vistaInicio"),
    ejercicios: document.getElementById("vistaEjercicios"),
    juego: document.getElementById("vistaJuego"),
    progreso: document.getElementById("vistaProgreso"),
  };

  const ejercicios = [
    { id: "gesto01", numero: "01", nombre: "Abrir y cerrar la mano", descripcion: "Tu mano es una flor que se abre y se cierra. 🌸", nivel: "Básico", disponible: true, simbolo: "✋" },
    { id: "gesto02", numero: "02", nombre: "Abducción y aducción del pulgar", descripcion: "Tu pulgar es una puerta que se abre. 🚪", nivel: "Básico", disponible: true, simbolo: "👍" },
    { id: "gesto03", numero: "03", nombre: "Extensión individual de dedos", descripcion: "Cada dedito sale a saludar. 👋", nivel: "Intermedio", disponible: true, simbolo: "☝️" },
    { id: "gesto04", numero: "04", nombre: "Separación y unión de dedos", descripcion: "Tus dedos se abren como un abanico. 🖐️", nivel: "Intermedio", disponible: true, simbolo: "🖐️" },
    { id: "gesto05", numero: "05", nombre: "Pinza pulgar–índice", descripcion: "Tus dedos son las pinzas de un cangrejo. 🦀", nivel: "Intermedio", disponible: true, simbolo: "🦀" },
    { id: "gesto06", numero: "06", nombre: "Flexión y extensión de dedos", descripcion: "Tus dedos son un gusanito que se estira. 🐛", nivel: "Intermedio", disponible: true, simbolo: "🐛" },
    { id: "gesto07", numero: "07", nombre: "Flexión y extensión de muñeca", descripcion: "Tu muñeca se mueve como una ola. 🌊", nivel: "Avanzado", disponible: true, simbolo: "🌊" },
    { id: "gesto08", numero: "08", nombre: "Agarre y liberación", descripcion: "Atrapa una pelota invisible. ⚽", nivel: "Avanzado", disponible: true, simbolo: "⚽" },
  ];

  // Nivel en palabras de niño.
  const nivelesNinos = { "Básico": "Fácil ⭐", "Intermedio": "Medio ⭐⭐", "Avanzado": "Difícil ⭐⭐⭐" };

  function crearTarjetas(contenedor) {
    contenedor.innerHTML = ejercicios.map((ejercicio) => `
      <article class="tarjeta-ejercicio ${ejercicio.disponible ? "disponible" : ""}" ${ejercicio.disponible ? `data-ejercicio="${ejercicio.id}" tabindex="0" role="button" aria-label="Iniciar ${ejercicio.nombre}"` : "aria-disabled=\"true\""}>
        <span class="ejercicio-numero">HM — ${ejercicio.numero}</span>
        <span class="ejercicio-ilustracion">${ejercicio.simbolo}</span>
        <h3>${ejercicio.nombre}</h3><p>${ejercicio.descripcion}</p>
        <div class="tarjeta-ejercicio-pie"><span class="chip-nivel ${ejercicio.disponible ? "" : "chip-bloqueado"}">${ejercicio.disponible ? (nivelesNinos[ejercicio.nivel] || ejercicio.nivel) : "Muy pronto"}</span>${ejercicio.disponible ? '<span class="flecha-ejercicio">↗</span>' : '<span class="chip-estado">¡Ya viene!</span>'}</div>
      </article>`).join("");
    contenedor.querySelectorAll("[data-ejercicio]").forEach((tarjeta) => {
      const abrir = () => abrirEjercicio(tarjeta.dataset.ejercicio);
      tarjeta.addEventListener("click", abrir);
      tarjeta.addEventListener("keydown", (evento) => { if (evento.key === "Enter" || evento.key === " ") { evento.preventDefault(); abrir(); } });
    });
  }

  function cambiarVista(nombre) {
    Object.entries(vistas).forEach(([clave, vista]) => vista.classList.toggle("activa", clave === nombre));
    document.querySelectorAll(".menu-enlace").forEach((boton) => boton.classList.toggle("activo", boton.dataset.vista === nombre));
    if (nombre === "progreso") window.HandMotionProgreso.actualizar().catch(console.error);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function abrirEjercicio(id) {
    const ejercicio = ejercicios.find((item) => item.id === id);
    if (!ejercicio || !ejercicio.disponible) return;
    cambiarVista("juego");
    window.HandMotionJuego.iniciar(ejercicio);
  }

  document.querySelectorAll(".menu-enlace,[data-vista]").forEach((boton) => {
    boton.addEventListener("click", () => cambiarVista(boton.dataset.vista));
  });
  document.querySelectorAll("[data-ir-ejercicios]").forEach((boton) => boton.addEventListener("click", () => cambiarVista("ejercicios")));
  document.getElementById("volverEjercicios").addEventListener("click", () => {
    window.HandMotionJuego.detenerCamara();
    cambiarVista("ejercicios");
  });
  document.getElementById("botonSonido").addEventListener("click", (evento) => {
    const silenciado = window.HandMotionAudio.alternar();
    evento.currentTarget.textContent = silenciado ? "♫̸" : "♫";
    evento.currentTarget.title = silenciado ? "Activar sonido" : "Silenciar sonido";
  });

  crearTarjetas(document.getElementById("rejillaEjercicios"));
  crearTarjetas(document.getElementById("rejillaEjerciciosCompleta"));
  window.HandMotionProgreso.actualizar().catch(() => {});
})();