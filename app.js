const API_BASE_URL = "https://api.kfixsolutions.uk";

const SECTORES = [
  "Corazones (5-7)",
  "Perritos",
  "Nota express",
  "Abrazo VIP",
  "Vale especial",
];

const anguloSector = 360 / SECTORES.length; // 72 grados por sector

const ruletaEl = document.getElementById("ruleta");
const btnGirar = document.getElementById("btn-girar");
const tituloResultadoEl = document.getElementById("titulo-resultado");
const mensajeResultadoEl = document.getElementById("mensaje-resultado");
const estadoEl = document.getElementById("estado");
const capaFlotante = document.getElementById("capa-flotante");
const badgeFlotante = document.getElementById("badge-flotante");
const textoBadge = document.getElementById("texto-badge");

let rotacionActual = 0;
let ultimoResumen = "";
let ultimoDetalle = "";
let mostrandoDetalle = false;

// Coloca las etiquetas dentro de cada sector de la ruleta
function renderizarEtiquetasRuleta() {
  SECTORES.forEach((texto, idx) => {
    const span = document.createElement("span");
    span.className = "etiqueta-sector";
    span.textContent = texto;

    const centroGrados = idx * anguloSector + anguloSector / 2 - 90;
    span.style.transform = `rotate(${centroGrados}deg) translate(42px, -50%)`;
    ruletaEl.appendChild(span);
  });
}

function lanzarElementos(cantidad = 6, simbolo = "❤️") {
  for (let i = 0; i < cantidad; i++) {
    const item = document.createElement("span");
    item.className = "item-flotante";
    item.textContent = simbolo;

    const xPorc = Math.random() * 88 + 6;
    const tamRem = (Math.random() * 1.1 + 1.35).toFixed(2);
    const durSeg = (Math.random() * 1.3 + 2.5).toFixed(2);
    const derivaPx = Math.round((Math.random() - 0.5) * 140);
    const giroDeg = Math.round((Math.random() - 0.5) * 50);
    const retrasoMs = i * 110;

    item.style.setProperty("--x", `${xPorc}%`);
    item.style.setProperty("--tamano", `${tamRem}rem`);
    item.style.setProperty("--duracion", `${durSeg}s`);
    item.style.setProperty("--deriva", `${derivaPx}px`);
    item.style.setProperty("--giro", `${giroDeg}deg`);
    item.style.animationDelay = `${retrasoMs}ms`;

    capaFlotante.appendChild(item);

    setTimeout(() => {
      item.remove();
    }, parseFloat(durSeg) * 1000 + retrasoMs + 250);
  }
}

function actualizarBadge(datos) {
  const cant = datos.cantidad ?? 5;
  const plural = cant === 1 ? "" : "s";

  if (datos.id === "corazones") {
    ultimoResumen = `¡Te enviamos ${cant} corazón${cant === 1 ? "" : "es"}!`;
  } else if (datos.id === "perritos") {
    ultimoResumen = `¡Te enviamos ${cant} perrito${plural}!`;
  } else {
    ultimoResumen = `¡Te enviamos ${cant} ${datos.simbolo || "✨"}!`;
  }

  ultimoDetalle = `Folio ${datos.folio || "OK"} • Toca para volver`;
  mostrandoDetalle = false;
  textoBadge.textContent = ultimoResumen;
  badgeFlotante.classList.remove("oculto");
}

// Permite arrastrar el globo flotante y alternar detalle al hacer clic
let arrastrando = false;
let movido = false;
let offsetX = 0;
let offsetY = 0;

badgeFlotante.addEventListener("pointerdown", (e) => {
  arrastrando = true;
  movido = false;
  badgeFlotante.style.animation = "none";
  const rect = badgeFlotante.getBoundingClientRect();
  offsetX = e.clientX - rect.left;
  offsetY = e.clientY - rect.top;
  badgeFlotante.setPointerCapture(e.pointerId);
});

badgeFlotante.addEventListener("pointermove", (e) => {
  if (!arrastrando) return;
  movido = true;
  const maxX = window.innerWidth - badgeFlotante.offsetWidth - 8;
  const maxY = window.innerHeight - badgeFlotante.offsetHeight - 8;
  const x = Math.max(8, Math.min(maxX, e.clientX - offsetX));
  const y = Math.max(8, Math.min(maxY, e.clientY - offsetY));

  badgeFlotante.style.left = `${x}px`;
  badgeFlotante.style.top = `${y}px`;
  badgeFlotante.style.right = "auto";
  badgeFlotante.style.bottom = "auto";
});

badgeFlotante.addEventListener("pointerup", () => {
  if (!arrastrando) return;
  arrastrando = false;
  if (!movido && ultimoResumen) {
    mostrandoDetalle = !mostrandoDetalle;
    textoBadge.textContent = mostrandoDetalle ? ultimoDetalle : ultimoResumen;
  }
});

// Calcula el ángulo para que el puntero superior (0 deg) quede sobre el índice elegido
function calcularRotacionObjetivo(indiceGanador) {
  const centroSectorEnRuleta = indiceGanador * anguloSector + anguloSector / 2;
  const anguloDeseadoMod360 = (360 - centroSectorEnRuleta) % 360;
  const actualMod360 = ((rotacionActual % 360) + 360) % 360;
  let delta = (anguloDeseadoMod360 - actualMod360 + 360) % 360;
  if (delta < 15) delta += 360;
  const vueltasExtra = 5 * 360;
  return rotacionActual + vueltasExtra + delta;
}

async function solicitarYGirar() {
  btnGirar.disabled = true;
  btnGirar.textContent = "Consultando servidor...";
  estadoEl.classList.remove("error");
  estadoEl.textContent = "";

  try {
    const resp = await fetch(`${API_BASE_URL}/api/ruleta`, {
      cache: "no-store",
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }

    const datos = await resp.json();
    if (!datos.ok || typeof datos.indice !== "number") {
      throw new Error("Respuesta inválida");
    }

    btnGirar.textContent = "Girando...";
    rotacionActual = calcularRotacionObjetivo(datos.indice);
    ruletaEl.style.transform = `rotate(${rotacionActual}deg)`;

    setTimeout(() => {
      tituloResultadoEl.textContent = datos.titulo || "Respuesta del servidor";
      mensajeResultadoEl.textContent = datos.mensaje || "";
      lanzarElementos(datos.cantidad || 6, datos.simbolo || "❤️");
      actualizarBadge(datos);
      estadoEl.textContent = `Respondido por API (${datos.etiqueta})`;
      btnGirar.disabled = false;
      btnGirar.textContent = "Solicitar y girar ruleta";
    }, 3450);
  } catch (err) {
    estadoEl.classList.add("error");
    estadoEl.textContent = "Servidor no disponible o sin conexión ahora mismo";
    btnGirar.disabled = false;
    btnGirar.textContent = "Solicitar y girar ruleta";
  }
}

renderizarEtiquetasRuleta();
btnGirar.addEventListener("click", solicitarYGirar);
