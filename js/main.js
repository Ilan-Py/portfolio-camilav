// main.js: reel del inicio y línea de tiempo de la trayectoria

const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Reel del inicio: la tira de fotogramas avanza con el video y permite recorrerlo
const reel = document.querySelector('#reel');
const sonido = document.querySelector('#reel-sonido');
const pausa = document.querySelector('#reel-pausa');
const tira = document.querySelector('.tira');
const posicion = document.querySelector('#reel-posicion');
const FOTOGRAMAS = 14;

document.querySelector('.fotogramas').innerHTML = Array.from(
  { length: FOTOGRAMAS },
  (_, i) => `<span style="--i: ${i}"></span>`,
).join('');
tira.hidden = false;
document.querySelector('.controles').hidden = false;

const seguirReel = () => {
  if (reel.duration) posicion.value = (reel.currentTime / reel.duration) * 1000;
  if (!reel.paused) requestAnimationFrame(seguirReel);
};

reel.addEventListener('play', () => {
  pausa.textContent = 'Pausar';
  seguirReel();
});
reel.addEventListener('pause', () => {
  pausa.textContent = 'Reproducir';
});
// Los navegadores solo permiten el arranque automático sin sonido: lo activa la persona.
sonido.addEventListener('click', () => {
  reel.muted = !reel.muted;
  if (!reel.muted) {
    reel.currentTime = 0;
    reel.play();
  }
});
reel.addEventListener('volumechange', () => {
  sonido.textContent = reel.muted ? 'Activar sonido' : 'Silenciar';
});
pausa.addEventListener('click', () => (reel.paused ? reel.play() : reel.pause()));
posicion.addEventListener('input', () => {
  if (reel.duration) reel.currentTime = (posicion.value / 1000) * reel.duration;
});

// Arranca solo y sin sonido. Se detiene fuera de pantalla, salvo que ya esté en pausa.
if (!sinMovimiento) {
  let pausadoPorScroll = true;
  new IntersectionObserver(([entrada]) => {
    if (entrada.isIntersecting && pausadoPorScroll) {
      pausadoPorScroll = false;
      reel.play().catch(() => {});
    } else if (!entrada.isIntersecting && !reel.paused) {
      pausadoPorScroll = true;
      reel.pause();
    }
  }).observe(reel);
}

// 2. Un solo video a la vez
document.addEventListener(
  'play',
  ({ target }) => {
    document.querySelectorAll('video').forEach((video) => {
      if (video !== target) video.pause();
    });
  },
  true,
);

// 3. Carruseles: también se pueden deslizar con el dedo o con el teclado
document.querySelectorAll('.carrusel').forEach((carrusel) => {
  const total = carrusel.children.length;
  const control = document.createElement('div');
  control.className = 'pasar';
  control.innerHTML = `
    <button type="button" aria-label="Placa anterior"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
    <span class="cuenta"></span>
    <button type="button" aria-label="Placa siguiente"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>`;
  const [anterior, siguiente] = control.querySelectorAll('button');
  const cuenta = control.querySelector('.cuenta');

  const actual = () => Math.round(carrusel.scrollLeft / carrusel.clientWidth);
  const actualizar = () => {
    cuenta.textContent = `${actual() + 1}/${total}`;
    anterior.disabled = actual() === 0;
    siguiente.disabled = actual() === total - 1;
  };
  const mover = (paso) =>
    carrusel.scrollTo({
      left: (actual() + paso) * carrusel.clientWidth,
      behavior: sinMovimiento ? 'auto' : 'smooth',
    });

  anterior.addEventListener('click', () => mover(-1));
  siguiente.addEventListener('click', () => mover(1));
  carrusel.addEventListener('scroll', actualizar, { passive: true });
  carrusel.after(control);
  actualizar();
});

// 4. Trayectoria: llega hasta la fecha de hoy y se dibuja al entrar en pantalla
const linea = document.querySelector('.linea');
const hoy = new Date();
const anioDecimal = hoy.getFullYear() + (hoy.getMonth() + hoy.getDate() / 31) / 12;
linea.style.setProperty('--hoy', anioDecimal.toFixed(2));

if (!sinMovimiento) {
  linea.classList.add('en-espera');
  new IntersectionObserver(
    ([entrada], observador) => {
      if (!entrada.isIntersecting) return;
      linea.classList.remove('en-espera');
      observador.disconnect();
    },
    { threshold: 0.3 },
  ).observe(linea);
}
