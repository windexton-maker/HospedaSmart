* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  overflow-x: hidden;
  padding: 1.5rem;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #fdf2f8;
  background: radial-gradient(circle at top, #3b1128 0%, #170812 65%, #0b0409 100%);
}

.capa-flotante {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 1;
}

.item-flotante {
  position: fixed;
  bottom: -3rem;
  left: var(--x, 50%);
  font-size: var(--tamano, 2rem);
  opacity: 0;
  animation: flotarArriba var(--duracion, 3.2s) ease-out forwards;
}

@keyframes flotarArriba {
  0% {
    transform: translate(-50%, 0) scale(0.65) rotate(0deg);
    opacity: 0;
  }
  15% {
    opacity: 0.96;
  }
  80% {
    opacity: 0.9;
  }
  100% {
    transform: translate(calc(-50% + var(--deriva, 0px)), -108vh) scale(1.15) rotate(var(--giro, 20deg));
    opacity: 0;
  }
}

.panel {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 500px;
  padding: 2.25rem 1.75rem;
  text-align: center;
  border-radius: 26px;
  background: rgba(34, 10, 24, 0.82);
  border: 1px solid rgba(244, 114, 182, 0.24);
  box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(14px);
}

.sello {
  display: inline-block;
  padding: 0.3rem 0.85rem;
  margin-bottom: 0.85rem;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #f9a8d4;
  background: rgba(236, 72, 153, 0.15);
  border: 1px solid rgba(244, 114, 182, 0.3);
  border-radius: 999px;
}

h1 {
  font-size: clamp(1.5rem, 4.5vw, 2rem);
  font-weight: 700;
  letter-spacing: -0.02em;
}

.subtitulo {
  margin-top: 0.45rem;
  font-size: 0.92rem;
  color: #e2b8cf;
}

.zona-ruleta {
  position: relative;
  width: 260px;
  height: 260px;
  margin: 1.75rem auto 1.5rem;
}

.puntero {
  position: absolute;
  top: -14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 5;
  font-size: 1.65rem;
  color: #fde047;
  text-shadow: 0 3px 10px rgba(0, 0, 0, 0.7);
}

.ruleta {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: conic-gradient(
    #e11d48 0deg 72deg,
    #9333ea 72deg 144deg,
    #db2777 144deg 216deg,
    #ea580c 216deg 288deg,
    #be185d 288deg 360deg
  );
  border: 5px solid rgba(253, 224, 71, 0.75);
  box-shadow: 0 14px 35px rgba(0, 0, 0, 0.55), inset 0 0 18px rgba(0, 0, 0, 0.35);
  transition: transform 3.4s cubic-bezier(0.17, 0.89, 0.25, 1);
}

.etiqueta-sector {
  position: absolute;
  top: 50%;
  left: 50%;
  transform-origin: 0 0;
  font-size: 0.72rem;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.75);
  white-space: nowrap;
  pointer-events: none;
}

.centro-ruleta {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 4;
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: #170812;
  background: #fde047;
  border: 3px solid #ffffff;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
}

.boton-girar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 300px;
  padding: 0.95rem 1.75rem;
  font: inherit;
  font-size: 1rem;
  font-weight: 700;
  color: #170812;
  background: linear-gradient(135deg, #fde047 0%, #facc15 100%);
  border: none;
  border-radius: 15px;
  cursor: pointer;
  box-shadow: 0 12px 26px -6px rgba(250, 204, 21, 0.45);
  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
}

.boton-girar:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 16px 30px -6px rgba(250, 204, 21, 0.6);
}

.boton-girar:disabled {
  opacity: 0.65;
  cursor: wait;
}

.resultado {
  margin-top: 1.5rem;
  padding: 1.1rem 1.2rem;
  border-radius: 18px;
  background: rgba(23, 8, 18, 0.65);
  border: 1px solid rgba(244, 114, 182, 0.18);
}

.titulo-resultado {
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #f9a8d4;
}

.mensaje-resultado {
  margin-top: 0.4rem;
  font-size: 1.08rem;
  font-weight: 600;
  line-height: 1.4;
  color: #fff1f2;
}

.estado {
  min-height: 1.2rem;
  margin-top: 0.9rem;
  font-size: 0.82rem;
  color: #d4a3be;
}

.estado.error {
  color: #fca5a5;
}

/* Globo flotante interactivo y compacto */
.badge-flotante {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 0.95rem;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 700;
  color: #170812;
  background: #f9a8d4;
  border: 2px solid #fff1f2;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
  cursor: grab;
  user-select: none;
  touch-action: none;
  animation: reboteSuave 2.4s ease-in-out infinite;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.badge-flotante:active {
  cursor: grabbing;
}

.badge-flotante.oculto {
  opacity: 0;
  pointer-events: none;
  transform: translateY(10px) scale(0.95);
}

.punto-vivo {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #be123c;
}

@keyframes reboteSuave {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}
