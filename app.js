const API_BASE_URL = "https://api.kfixsolutions.uk";

const SECTORES = [
  "Corazones",
  "Luna (Husky)",
  "Vale McFlurry",
  "Salida al Cine",
  "Abrazo & Nota",
];

const MAPA_SVG = {
  corazones: "#svg-corazones",
  luna: "#svg-luna",
  mcflurry: "#svg-mcflurry",
  cine: "#svg-cine",
  abrazo: "#svg-abrazo",
};

const anguloSector = 360 / SECTORES.length;

const ruletaEl = document.getElementById("ruleta");
const btnGirar = document.getElementById("btn-girar");
const iconoResultadoEl = document.querySelector("#icono-resultado use");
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

function renderizarEtiquetasRuleta() {
  const radioEtiqueta = window.innerWidth < 420 ? 34 : 42;
  SECTORES.forEach((texto, idx) => {
    const span = document.createElement("span");
    span.className = "etiqueta-sector";
    span.textContent = texto;

    const centroGrados = idx * anguloSector + anguloSector / 2 - 90;
    span.style.transform = `rotate(${centroGrados}deg) translate(${radioEtiqueta}px, -50%)`;
    ruletaEl.appendChild(span);
  });
}

function lanzarIlustraciones(idOpcion, cantidad = 5) {
  const hrefSvg = MAPA_SVG[idOpcion] || "#svg-corazones";
  const baseTamano = window.innerWidth < 480 ? 44 : 58;

  for (let i = 0; i < cantidad; i++) {
    const contenedor = document.createElement("div");
    contenedor.className = "item-flotante";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 48 48");

    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", hrefSvg);
    svg.appendChild(use);
    contenedor.appendChild(svg);

    const xPorc = Math.random() * 86 + 7;
    const tamPx = Math.round(baseTamano * (Math.random() * 0.45 + 0.85));
    const durSeg = (Math.random() * 1.4 + 2.8).toFixed(2);
    const derivaPx = Math.round((Math.random() - 0.5) * 130);
    const giroDeg = Math.round((Math.random() - 0.5) * 36);
    const retrasoMs = i * 130;

    contenedor.style.setProperty("--x", `${xPorc}%`);
    contenedor.style.setProperty("--tamano", `${tamPx}px`);
    contenedor.style.setProperty("--duracion", `${durSeg}s`);
    contenedor.style.setProperty("--deriva", `${derivaPx}px`);
    contenedor.style.setProperty("--giro", `${giroDeg}deg`);
    contenedor.style.animationDelay = `${retrasoMs}ms`;

    capaFlotante.appendChild(contenedor);

    setTimeout(() => {
      contenedor.remove();
    }, parseFloat(durSeg) * 1000 + retrasoMs + 300);
  }
}

function actualizarBadge(datos) {
  const cant = datos.cantidad ?? 3;
  const plural = cant === 1 ? "" : "s";

  if (datos.id === "corazones") {
    ultimoResumen = `¡Te enviamos ${cant} corazón${cant === 1 ? "" : "es"}!`;
  } else if (datos.id === "luna") {
    ultimoResumen = `¡Te enviamos ${cant} Luna${plural}!`;
  } else if (datos.id === "mcflurry") {
    ultimoResumen = `¡Te enviamos ${cant} vale${plural} de McFlurry!`;
  } else if (datos.id === "cine") {
    ultimoResumen = `¡Te enviamos ${cant} pase${plural} de cine!`;
  } else {
    ultimoResumen = `¡Te enviamos ${cant} detalle${plural}!`;
  }

  ultimoDetalle = `Folio ${datos.folio || "OK"} • Toca para volver`;
  mostrandoDetalle = false;
  textoBadge.textContent = ultimoResumen;
  badgeFlotante.classList.remove("oculto");
}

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
      iconoResultadoEl.setAttribute("href", MAPA_SVG[datos.id] || "#svg-corazones");
      tituloResultadoEl.textContent = datos.titulo || "Respuesta del servidor";
      mensajeResultadoEl.textContent = datos.mensaje || "";
      lanzarIlustraciones(datos.id, datos.cantidad || 4);
      actualizarBadge(datos);
      estadoEl.textContent = `Respondido por API • ${datos.etiqueta}`;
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
