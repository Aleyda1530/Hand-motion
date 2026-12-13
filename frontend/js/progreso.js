
/* Consulta el historial y el progreso acumulado de cada ejercicio. */
window.HandMotionProgreso = (() => {
  const imagenes = {
    gesto01: "gesto01.png",
    gesto02: "gesto02.png",
    gesto03: "gesto03.png",
    gesto04: "gesto04.png",
    gesto05: "gesto05.png",
    gesto06: "gesto06.png",
    gesto07: "gesto07.png",
    gesto08: "gesto08.png",
  };

  async function obtenerHistorial() {
    const respuesta = await fetch("/api/historial");
    if (!respuesta.ok) throw new Error("No se pudo consultar el historial.");
    return respuesta.json();
  }

  async function obtenerProgreso() {
    const respuesta = await fetch("/api/progreso");
    if (!respuesta.ok) throw new Error("No se pudo consultar el progreso.");
    return respuesta.json();
  }

  async function actualizar() {
    const [historial, ejercicios] = await Promise.all([
      obtenerHistorial(),
      obtenerProgreso(),
    ]);

    const sesiones = historial.length;
    const repeticiones = historial.reduce(
      (total, item) => total + item.repeticiones, 0
    );
    const puntos = historial.reduce(
      (total, item) => total + item.puntos, 0
    );

    ["totalSesiones", "sesionesHistorial"].forEach(
      (id) => ponerTexto(id, sesiones)
    );
    ["totalRepeticiones", "repeticionesHistorial"].forEach(
      (id) => ponerTexto(id, repeticiones)
    );
    ["totalPuntos", "puntosHistorial"].forEach(
      (id) => ponerTexto(id, puntos)
    );

    mostrarProgresoEjercicios(ejercicios);
    mostrarHistorial(historial);
  }

  function mostrarProgresoEjercicios(ejercicios) {
    const contenedor = document.getElementById("listaProgresoEjercicios");
    if (!contenedor) return;

    contenedor.innerHTML = ejercicios.map((ejercicio) => {
      const total = ejercicio.repeticiones_acumuladas;
      const nivel = ejercicio.nivel_progreso;
      const porcentaje = ejercicio.porcentaje;
      const meta = ejercicio.siguiente_meta;
      const imagen = imagenes[ejercicio.id];

      const mensajeMeta = ejercicio.completado
        ? "¡Has completado todas las metas!"
        : `${total} de ${meta} repeticiones`;

      const mensajeNivel = ejercicio.completado
        ? "¡Nivel máximo alcanzado!"
        : `Siguiente nivel: ${meta} repeticiones`;

      return `
        <article class="tarjeta-progreso">
          <div class="progreso-imagen">
            <img
              src="/static/assets/images/${imagen}"
              alt="Guía del ejercicio ${escapar(ejercicio.nombre)}"
              onerror="this.style.display='none'"
            >
            <span class="progreso-numero">${escapar(ejercicio.id.replace("gesto", ""))}</span>
          </div>

          <div class="progreso-contenido">
            <span class="progreso-etiqueta">PROGRESO DEL EJERCICIO</span>
            <h3>${escapar(ejercicio.nombre)}</h3>

            <div class="progreso-nivel">
              <span class="nivel-medalla">${escapar(nivel)}</span>
              <strong>${total} <small>repeticiones</small></strong>
            </div>

            <div class="progreso-barra-fondo">
              <div class="progreso-barra-valor" style="width: ${porcentaje}%"></div>
            </div>

            <div class="progreso-detalle">
              <span>${mensajeMeta}</span>
              <strong>${porcentaje}%</strong>
            </div>

            <p class="progreso-siguiente">${mensajeNivel}</p>
          </div>
        </article>
      `;
    }).join("");
  }

  function mostrarHistorial(historial) {
    const lista = document.getElementById("listaHistorial");

    if (!historial.length) {
      lista.innerHTML = `
        <div class="historial-vacio">
          Todavía no hay sesiones registradas. Completa un ejercicio para comenzar.
        </div>`;
      return;
    }

    lista.innerHTML = historial.map((sesion) => {
      const fecha = new Date(
        `${sesion.fecha.replace(" ", "T")}Z`
      ).toLocaleString("es-PE", {
        dateStyle: "medium",
        timeStyle: "short",
      });

      return `
        <article class="fila-historial">
          <div>
            <strong>${escapar(sesion.ejercicio_id)} · ${escapar(sesion.alias)}</strong>
            <small>${fecha} · ${sesion.repeticiones} repeticiones · ${sesion.duracion_segundos}s</small>
          </div>
          <span class="historial-puntos">+${sesion.puntos} pts</span>
        </article>`;
    }).join("");
  }

  function ponerTexto(id, valor) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.textContent = valor;
  }

  function escapar(valor) {
    return String(valor).replace(/[&<>"']/g, (caracter) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[caracter]);
  }

  return { actualizar };
})();
