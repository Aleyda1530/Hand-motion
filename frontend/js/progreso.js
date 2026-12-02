/* Consulta y presenta el historial local devuelto por el backend. */
window.HandMotionProgreso = (() => {
  async function obtenerHistorial() {
    const respuesta = await fetch("/api/historial");
    if (!respuesta.ok) throw new Error("No se pudo consultar el historial.");
    return respuesta.json();
  }

  async function actualizar() {
    const historial = await obtenerHistorial();
    const sesiones = historial.length;
    const repeticiones = historial.reduce((total, item) => total + item.repeticiones, 0);
    const puntos = historial.reduce((total, item) => total + item.puntos, 0);

    ["totalSesiones", "sesionesHistorial"].forEach((id) => ponerTexto(id, sesiones));
    ["totalRepeticiones", "repeticionesHistorial"].forEach((id) => ponerTexto(id, repeticiones));
    ["totalPuntos", "puntosHistorial"].forEach((id) => ponerTexto(id, puntos));

    const lista = document.getElementById("listaHistorial");
    if (!historial.length) {
      lista.innerHTML = '<div class="historial-vacio">Todavía no hay sesiones registradas. Completa un ejercicio para comenzar.</div>';
      return;
    }

    lista.innerHTML = historial.map((sesion) => {
      const fecha = new Date(`${sesion.fecha.replace(" ", "T")}Z`).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" });
      return `<article class="fila-historial"><div><strong>${escapar(sesion.ejercicio_id)} · ${escapar(sesion.alias)}</strong><small>${fecha} · ${sesion.repeticiones} repeticiones · ${sesion.duracion_segundos}s</small></div><span class="historial-puntos">+${sesion.puntos} pts</span></article>`;
    }).join("");
  }

  function ponerTexto(id, valor) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.textContent = valor;
  }

  function escapar(valor) {
    return String(valor).replace(/[&<>"']/g, (caracter) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[caracter]);
  }

  return { actualizar };
})();
