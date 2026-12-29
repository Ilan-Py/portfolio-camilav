// main.js: lleva la línea de tiempo hasta la fecha de hoy
const hoy = new Date();
const anioDecimal = hoy.getFullYear() + (hoy.getMonth() + hoy.getDate() / 31) / 12;
document.querySelector('.linea')?.style.setProperty('--hoy', anioDecimal.toFixed(2));
