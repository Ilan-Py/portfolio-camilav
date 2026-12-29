// main.js: reel del inicio y línea de tiempo de la trayectoria

const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Reel del inicio: la tira de fotogramas avanza con el video y permite recorrerlo
const reel = document.querySelector('#reel');
const pausa = document.querySelector('#reel-pausa');
const tira = document.querySelector('.tira');
const posicion = document.querySelector('#reel-posicion');
const FOTOGRAMAS = 14;

document.querySelector('.fotogramas').innerHTML = Array.from(
  { length: FOTOGRAMAS },
  (_, i) => `<span style="--i: ${i}"></span>`,
).join('');
tira.hidden = false;
pausa.hidden = false;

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

// 2. Trayectoria: llega hasta la fecha de hoy y se dibuja al entrar en pantalla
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
