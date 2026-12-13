const inputUrlApi = document.getElementById("url-api");
const btnHealth = document.getElementById("btn-health");
const btnHora = document.getElementById("btn-hora");
const textoEstado = document.getElementById("estado");
const cajaResultado = document.getElementById("resultado");

const CLAVE_ALMACENAMIENTO = "hospedasmart_tunnel_url";

inputUrlApi.value = localStorage.getItem(CLAVE_ALMACENAMIENTO) || "";

inputUrlApi.addEventListener("input", () => {
  localStorage.setItem(CLAVE_ALMACENAMIENTO, inputUrlApi.value.trim());
});

async function invocarEndpoint(ruta) {
  const urlBase = inputUrlApi.value.trim().replace(/\/+$/, "");

  if (!urlBase) {
    textoEstado.textContent = "Estado: ingresa la URL del túnel de Cloudflare";
    return;
  }

  const endpoint = `${urlBase}${ruta}`;
  textoEstado.textContent = `Estado: consultando ${endpoint}...`;
  cajaResultado.textContent = "";

  try {
    const respuesta = await fetch(endpoint);
    const cuerpoTexto = await respuesta.text();
    textoEstado.textContent = `Estado: HTTP ${respuesta.status}`;

    try {
      const json = JSON.parse(cuerpoTexto);
      cajaResultado.textContent = JSON.stringify(json, null, 2);
    } catch {
      cajaResultado.textContent = cuerpoTexto || "(Sin contenido)";
    }
  } catch (error) {
    textoEstado.textContent = "Estado: error de conexión o CORS";
    cajaResultado.textContent = String(error);
  }
}

btnHealth.addEventListener("click", () => invocarEndpoint("/api/health"));
btnHora.addEventListener("click", () => invocarEndpoint("/api/hora"));