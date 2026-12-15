
const API_BASE_URL = "https://5100-38-19-74-55.ngrok-free.app";
const TIEMPO_MAXIMO_GIRO = 4300;

// El orden debe coincidir exactamente con OPCIONES_RULETA en server.py.
const OPCIONES = [
  { id: "corazones", etiqueta: "Corazones" },
  { id: "luna", etiqueta: "Luna" },
  { id: "mcflurry", etiqueta: "McFlurry" },
  { id: "cine", etiqueta: "Cine" },
  { id: "abrazo", etiqueta: "Abrazo" },
];

const ICONOS_SVG = {
  corazones: "#svg-corazones",
  luna: "#svg-luna",
  mcflurry: "#svg-mcflurry",
  cine: "#svg-cine",
  abrazo: "#svg-abrazo",
};

const anguloSector = 360 / OPCIONES.length;

const ruletaEl = document.getElementById("ruleta");
const etiquetasEl = document.getElementById("etiquetas-ruleta");
const btnGirar = document.getElementById("btn-girar");

const resultadoOpcionEl = document.getElementById("resultado-opcion");
const mensajeResultadoEl = document.getElementById("mensaje-resultado");

const estadoEl = document.getElementById("estado");
const capaFlotante = document.getElementById("capa-flotante");

let rotacionActual = 0;


// Generar las etiquetas de los cinco sectores.
function renderizarEtiquetasRuleta() {
  const radio = 31;

  OPCIONES.forEach((opcion, indice) => {

    // El primer sector comienza arriba y avanza en sentido horario.
    const angulo =
      (indice * anguloSector + anguloSector / 2 - 90) * Math.PI / 180;

    const x = 50 + radio * Math.cos(angulo);
    const y = 50 + radio * Math.sin(angulo);

    const etiqueta = document.createElement("span");

    etiqueta.className = "etiqueta-sector";
    etiqueta.textContent = opcion.etiqueta;

    etiqueta.style.left = `${x}%`;
    etiqueta.style.top = `${y}%`;

    etiquetasEl.appendChild(etiqueta);
  });
}


// Crear ilustraciones SVG animadas según el resultado.
function lanzarIlustraciones(idOpcion, cantidad = 8) {

  const hrefSvg = ICONOS_SVG[idOpcion];

  if (!hrefSvg) return;

  const tamanoBase = window.innerWidth < 480 ? 42 : 54;

  for (let i = 0; i < cantidad; i += 1) {

    const contenedor = document.createElement("div");
    contenedor.className = "ilustracion-flotante";

    const svg = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg"
    );

    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("focusable", "false");

    const use = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "use"
    );

    use.setAttribute("href", hrefSvg);

    svg.appendChild(use);
    contenedor.appendChild(svg);

    // Valores aleatorios para que las ilustraciones no salgan iguales.
    const tamano = Math.round(
      tamanoBase * (0.82 + Math.random() * 0.45)
    );

    const duracion = 3.3 + Math.random() * 1.3;
    const retraso = i * 115;

    contenedor.style.setProperty(
      "--x",
      `${7 + Math.random() * 86}%`
    );

    contenedor.style.setProperty(
      "--tamano",
      `${tamano}px`
    );

    contenedor.style.setProperty(
      "--duracion",
      `${duracion.toFixed(2)}s`
    );

    contenedor.style.setProperty(
      "--deriva",
      `${Math.round((Math.random() - 0.5) * 120)}px`
    );

    contenedor.style.setProperty(
      "--giro",
      `${Math.round((Math.random() - 0.5) * 38)}deg`
    );

    contenedor.style.setProperty(
      "--retraso",
      `${retraso}ms`
    );

    capaFlotante.appendChild(contenedor);

    // Eliminar el elemento cuando termina su animación.
    window.setTimeout(
      () => contenedor.remove(),
      duracion * 1000 + retraso + 350
    );
  }
}


// Calcular la rotación para que la opción ganadora quede debajo del puntero.
function calcularRotacionObjetivo(indiceGanador) {

  const centroSector =
    indiceGanador * anguloSector + anguloSector / 2;

  const anguloFinal = (360 - centroSector) % 360;

  const rotacionNormalizada =
    ((rotacionActual % 360) + 360) % 360;

  let diferencia =
    (anguloFinal - rotacionNormalizada + 360) % 360;

  // Evita que una solicitud haga que la ruleta apenas se mueva.
  if (diferencia < 18) {
    diferencia += 360;
  }

  const vueltasCompletas = 5 * 360;

  return rotacionActual + vueltasCompletas + diferencia;
}


// Esperar a que termine la animación de la ruleta.
function esperarFinDelGiro() {

  return new Promise((resolve) => {

    let finalizado = false;

    const terminar = () => {

      if (finalizado) return;

      finalizado = true;

      ruletaEl.removeEventListener(
        "transitionend",
        alTerminarTransicion
      );

      window.clearTimeout(temporizador);

      resolve();
    };

    const alTerminarTransicion = (evento) => {

      if (
        evento.target === ruletaEl &&
        evento.propertyName === "transform"
      ) {
        terminar();
      }
    };

    ruletaEl.addEventListener(
      "transitionend",
      alTerminarTransicion
    );

    const temporizador = window.setTimeout(
      terminar,
      TIEMPO_MAXIMO_GIRO
    );
  });
}


// Solicitar un resultado a la API y girar la ruleta.
async function solicitarYGirar() {

  btnGirar.disabled = true;
  btnGirar.textContent = "Girando...";

  estadoEl.textContent = "";

  try {

    const respuesta = await fetch(
      `${API_BASE_URL}/api/ruleta`,
      {
        method: "GET",
        cache: "no-store",
        headers: {
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true"
      },
      }
    );

    if (!respuesta.ok) {
      throw new Error(
        `El servidor respondió con HTTP ${respuesta.status}`
      );
    }

    const datos = await respuesta.json();

    const opcion = Number.isInteger(datos.indice)
      ? OPCIONES[datos.indice]
      : null;

    // Comprobar que el índice y el identificador coincidan.
    if (
      !datos.ok ||
      !opcion ||
      opcion.id !== datos.id ||
      !ICONOS_SVG[datos.id]
    ) {
      throw new Error(
        "La respuesta de la API no coincide con las opciones de la ruleta."
      );
    }

    // Calcular y ejecutar el giro.
    rotacionActual = calcularRotacionObjetivo(datos.indice);

    ruletaEl.style.transform =
      `rotate(${rotacionActual}deg)`;

    // Esperar a que termine la animación.
    await esperarFinDelGiro();

    // Mostrar el resultado debajo de la ruleta.
    resultadoOpcionEl.textContent =
      datos.etiqueta || opcion.etiqueta;

    mensajeResultadoEl.textContent =
      datos.mensaje || "¡Hay una sorpresa esperándote!";

    // Lanzar las imágenes animadas del resultado ganador.
    lanzarIlustraciones(datos.id);

  } catch (error) {

    console.error(
      "No se pudo completar la solicitud de la ruleta:",
      error
    );

    estadoEl.textContent =
      "No se pudo conectar con el servidor. Inténtalo de nuevo.";

  } finally {

    btnGirar.disabled = false;
    btnGirar.textContent = "Girar ruleta";

  }
}


// Inicializar la aplicación.
renderizarEtiquetasRuleta();

btnGirar.addEventListener(
  "click",
  solicitarYGirar
);
