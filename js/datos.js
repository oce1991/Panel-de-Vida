// Valores de partida. Aquí NO van datos personales: este archivo es público.
// Tus datos se guardan en Supabase y se editan desde el propio panel.
window.PANEL = window.PANEL || {};

PANEL.persona = { nombre: '', ciudad: '', lat: null, lon: null, foco: '' };
PANEL.vence = [];
PANEL.dinero = {
  presupuesto: 0,
  categorias: [
    { id: 'casa', nombre: 'Casa', color: 'azul' },
    { id: 'comida', nombre: 'Comida', color: 'coral' },
    { id: 'transporte', nombre: 'Coche y transporte', color: 'ambar' },
    { id: 'ocio', nombre: 'Ocio', color: 'violeta' },
    { id: 'suscripciones', nombre: 'Suscripciones', color: 'cian' },
    { id: 'salud', nombre: 'Salud', color: 'verde' },
    { id: 'otros', nombre: 'Otros', color: 'gris' },
  ],
  gastos: [],
};
PANEL.suscripciones = [];
PANEL.ahorro = [];
PANEL.habitos = [];
PANEL.salud = { suenoMeta: 7.5, pasosMeta: 8000 };
PANEL.objetivos = [];
PANEL.gente = [];
PANEL.ingresos = [];
PANEL.movsAhorro = [];
