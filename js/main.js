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

// 3. Pieza en grande. Sin JavaScript, el enlace abre el archivo directamente.
const detalle = document.querySelector('.detalle');
const media = detalle.querySelector('.detalle-media');
const WHATSAPP = 'https://wa.me/5493425488386?text=';

const crearVideo = (enlace, titulo) => {
  const video = document.createElement('video');
  Object.assign(video, { src: enlace.href, controls: true, autoplay: true, playsInline: true });
  video.poster = enlace.querySelector('img').src;
  video.setAttribute('aria-label', titulo);
  return [video];
};

const crearCarrusel = (plantilla, titulo) => {
  const carrusel = document.createElement('div');
  carrusel.className = 'carrusel';
  carrusel.tabIndex = 0;
  carrusel.setAttribute('role', 'group');
  carrusel.setAttribute('aria-label', titulo);
  carrusel.append(plantilla.content.cloneNode(true));

  const total = carrusel.children.length;
  const control = document.createElement('div');
  control.className = 'pasar';
  control.innerHTML = `
    <button type="button" aria-label="Placa anterior"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
    <span></span>
    <button type="button" aria-label="Placa siguiente"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>`;
  const [anterior, siguiente] = control.querySelectorAll('button');

  const actual = () => Math.round(carrusel.scrollLeft / (carrusel.clientWidth || 1));
  const actualizar = () => {
    control.querySelector('span').textContent = `${actual() + 1} de ${total}`;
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
  actualizar();
  return [carrusel, control];
};

document.querySelectorAll('.pieza').forEach((pieza) => {
  const enlace = pieza.querySelector('a');
  enlace.addEventListener('click', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    evento.preventDefault();

    const titulo = pieza.querySelector('strong').textContent;
    const plantilla = pieza.querySelector('template');
    const texto = (selector, contenido) => {
      detalle.querySelector(selector).textContent = contenido;
    };
    const proyecto = pieza.closest('.proyecto').querySelector('h3').textContent;
    texto('.detalle-proyecto', `${proyecto}, ${pieza.querySelector('.tipo').textContent.toLowerCase()}`);
    texto('h2', titulo);
    texto('.detalle-descripcion', pieza.querySelector('.descripcion').textContent);
    texto('.detalle-rol strong', pieza.querySelector('.rol').textContent);
    detalle.querySelector('.boton').href =
      WHATSAPP + encodeURIComponent(`Hola Camila, vi "${titulo}" en tu portfolio y quiero algo así para `);

    reel.pause();
    detalle.showModal();
    detalle.scrollTop = 0;
    media.replaceChildren(...(plantilla ? crearCarrusel(plantilla, titulo) : crearVideo(enlace, titulo)));
  });
});

detalle.querySelector('.cerrar').addEventListener('click', () => detalle.close());
detalle.addEventListener('click', ({ target }) => {
  if (target === detalle) detalle.close(); // Clic en el fondo
});
detalle.addEventListener('close', () => media.replaceChildren());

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

// 5. Flor flotante: se esconde en el inicio y en Contacto, donde ya hay un botón de WhatsApp
const flotante = document.querySelector('.flotante');
const conBoton = new Set();
const vigia = new IntersectionObserver((entradas) => {
  entradas.forEach(({ target, isIntersecting }) =>
    isIntersecting ? conBoton.add(target) : conBoton.delete(target),
  );
  flotante.classList.toggle('oculta', conBoton.size > 0);
});
[document.querySelector('.inicio'), document.querySelector('.contacto')].forEach((s) => vigia.observe(s));
