// Tu agenda. Claude reescribe este archivo cuando le dices «actualiza el panel».
//
// Formato de cada evento:
//   { titulo: 'Dentista', calendario: 'salud', inicio: '2026-11-17T10:00', fin: '2026-11-17T10:45', lugar: 'Clínica Sanz' }
//   Eventos de todo el día: { titulo: 'Cumple de Laura', calendario: 'cumples', inicio: '2026-11-19', todoElDia: true }
window.PANEL = window.PANEL || {};

PANEL.calendario = {
  fuente: 'ninguna', // 'google', 'outlook' o 'ical' cuando venga de tu calendario
  actualizado: null,
  calendarios: [
    { id: 'trabajo', nombre: 'Trabajo', color: 'azul' },
    { id: 'familia', nombre: 'Familia', color: 'coral' },
    { id: 'personal', nombre: 'Personal', color: 'verde' },
    { id: 'salud', nombre: 'Salud', color: 'violeta' },
    { id: 'casa', nombre: 'Casa y papeles', color: 'ambar' },
    { id: 'cumples', nombre: 'Cumpleaños', color: 'rosa' },
  ],
  eventos: [],
};
