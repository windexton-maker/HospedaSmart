// Reemplaza por la URL fija de tu túnel de Cloudflare (sin barra final):
const API_BASE_URL = "https://api.kfixsolutions.uk";

const elHoras = document.getElementById("horas");
const elMinutos = document.getElementById("minutos");
const elSegundos = document.getElementById("segundos");
const elFechaTexto = document.getElementById("fecha-texto");
const elZonaHoraria = document.getElementById("zona-horaria");
const elEstado = document.getElementById("estado");
const btnConsultar = document.getElementById("btn-consultar");

let desfaseMs = null;
let intervaloReloj = null;
let zonaServidor = "America/Guayaquil";

function formatearFechaLarga(fechaObj, zona) {
  return new Intl.DateTimeFormat("es-EC", {
    timeZone: zona,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(fechaObj);
}

function obtenerPartesHora(fechaObj, zona) {
  const partes = new Intl.DateTimeFormat("es-EC", {
    timeZone: zona,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(fechaObj);

  const mapa = {};
  for (const p of partes) {
    mapa[p.type] = p.value;
  }
  return mapa;
}

function actualizarPantalla() {
  if (desfaseMs === null) return;

  const ahoraSincronizado = new Date(Date.now() + desfaseMs);
  const { hour, minute, second } = obtenerPartesHora(ahoraSincronizado, zonaServidor);

  elHoras.textContent = hour;
  elMinutos.textContent = minute;
  elSegundos.textContent = second;
  elFechaTexto.textContent = formatearFechaLarga(ahoraSincronizado, zonaServidor);
}

async function consultarHora() {
  btnConsultar.disabled = true;
  btnConsultar.textContent = "Consultando...";
  elEstado.classList.remove("error");
  elEstado.textContent = "";

  try {
    const inicioPeticion = Date.now();
    const respuesta = await fetch(`${API_BASE_URL}/api/hora`, {
      cache: "no-store",
    });

    if (!respuesta.ok) {
      throw new Error(`HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    const finPeticion = Date.now();

    if (!datos.ok || !datos.fecha_hora) {
      throw new Error("Respuesta inesperada del servidor");
    }

    const tiempoServidorMs = Date.parse(datos.fecha_hora);
    const tiempoLocalMedioMs = Math.round((inicioPeticion + finPeticion) / 2);

    desfaseMs = tiempoServidorMs - tiempoLocalMedioMs;
    zonaServidor = datos.zona_horaria || "America/Guayaquil";
    elZonaHoraria.textContent = zonaServidor;

    actualizarPantalla();

    if (intervaloReloj) {
      clearInterval(intervaloReloj);
    }
    intervaloReloj = setInterval(actualizarPantalla, 250);

    elEstado.textContent = "Sincronizado con el servidor";
  } catch (error) {
    elEstado.classList.add("error");
    elEstado.textContent = `No se pudo obtener la hora (${error.message})`;
  } finally {
    btnConsultar.disabled = false;
    btnConsultar.textContent = "Consultar hora";
  }
}

btnConsultar.addEventListener("click", consultarHora);
