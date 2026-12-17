# Panel de vida

Mi panel personal: lo abro por la mañana y veo mi día y cómo voy en todo (agenda, lo que vence, dinero, suscripciones, hábitos, salud, objetivos, gente y huchas).

## Para quién es
Para mí. No soy programador: explícame cada cambio en una frase y sin jerga.

## Cómo está hecho
- HTML, CSS y JavaScript normales, sin librerías. Publicado en GitHub Pages; los datos, en Supabase.
- `js/nube.js`: entrar y guardar. `js/config.js`: dirección y clave pública de Supabase.
- `js/app.js`: pinta cada tarjeta. `css/estilos.css`: el diseño.

## Importante
- Este repositorio es público: **nunca** subas datos personales, eventos del calendario ni claves secretas.
- El calendario aún no está conectado; no escribas eventos en `js/calendario.js`.

## Reglas
- Antes de un cambio grande, **primero el plan** y espera a que te diga que sí.
- **Un cambio cada vez.** Cuando funcione, guárdalo con un commit de Git con un mensaje en español.
- Compruébalo en el navegador (portátil y móvil) antes de decirme que está.
- Nada de librerías ni servidores salvo que te lo pida.
- Todo en español de España: fechas y euros en formato español (1.284 €, 13 de noviembre).
- Los datos solo salen hacia Supabase; y la ciudad, para el tiempo (Open-Meteo).
