// Entrar con tu cuenta y mantener los datos iguales en todos tus aparatos (Supabase).
(function () {
  const C = window.CONFIG;
  const leerLocal = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const ponerLocal = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const copia = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

  // ── Juntar cambios de dos aparatos sin pisarse ───────────────────────
  const firma = (x) => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((c) => [c, v[c]])) : v));
  const esObjeto = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const esLista = (x) => Array.isArray(x) && x.every((e) => esObjeto(e) && e.id);
  function juntar(base, mio, suyo) {
    if (firma(mio) === firma(base)) return suyo;
    if (firma(suyo) === firma(base)) return mio;
    if (esLista(mio) && esLista(suyo)) {
      const por = (l) => Object.fromEntries((l || []).map((e) => [e.id, e]));
      const b = por(base), m = por(mio), s = por(suyo);
      return [...new Set([...suyo, ...mio].map((e) => e.id))].map((id) => juntar(b[id], m[id], s[id])).filter(Boolean);
    }
    if (esObjeto(mio) && esObjeto(suyo)) {
      const r = {};
      new Set([...Object.keys(suyo), ...Object.keys(mio)]).forEach((k) => { const v = juntar((base || {})[k], mio[k], suyo[k]); if (v !== undefined) r[k] = v; });
      return r;
    }
    return mio;
  }

  // ── Llamadas a Supabase ──────────────────────────────────────────────
  let sesion = leerLocal('panel:sesion');
  let caja = leerLocal('panel:cache'); // { uid, datos, base, version }
  const pendiente = () => !!caja && firma(caja.datos) !== firma(caja.base);
  const recordar = () => ponerLocal('panel:cache', caja);

  async function entrar(tipo, cuerpo) {
    const r = await fetch(`${C.url}/auth/v1/token?grant_type=${tipo}`, { method: 'POST', headers: { apikey: C.clave, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
    if (!r.ok) { const e = new Error('acceso'); e.estado = r.status; throw e; }
    const j = await r.json();
    sesion = { token: j.access_token, refresco: j.refresh_token, caduca: Date.now() + j.expires_in * 1000, uid: j.user.id };
    ponerLocal('panel:sesion', sesion);
  }

  async function api(ruta, opciones = {}) {
    if (Date.now() > sesion.caduca - 60000) {
      try { await entrar('refresh_token', { refresh_token: sesion.refresco }); }
      catch (e) { if (e.estado === 400 || e.estado === 401) salirSinMas(); throw e; }
    }
    const r = await fetch(`${C.url}/rest/v1/${ruta}`, { ...opciones, headers: { apikey: C.clave, Authorization: `Bearer ${sesion.token}`, 'Content-Type': 'application/json', Prefer: 'return=representation' } });
    if (!r.ok) throw new Error('supabase ' + r.status);
    return r.json();
  }
  const traer = async () => (await api(`panel?select=datos,version&user_id=eq.${sesion.uid}`))[0] || { datos: {}, version: 0 };

  function recibir(fila) {
    // Copias separadas: lo que cambies no debe tocar la referencia de lo que hay en la nube
    caja.datos = copia(juntar(caja.base, caja.datos, fila.datos));
    caja.base = copia(fila.datos); caja.version = fila.version; recordar();
  }

  // ── Guardar ──────────────────────────────────────────────────────────
  let cola = Promise.resolve();
  let espera;
  async function subirAhora() {
    for (let intento = 0; intento < 4 && pendiente(); intento++) {
      const datos = copia(caja.datos), v = caja.version;
      const filas = v === 0
        ? await api('panel', { method: 'POST', body: JSON.stringify({ user_id: sesion.uid, datos, version: 1 }) })
        : await api(`panel?user_id=eq.${sesion.uid}&version=eq.${v}`, { method: 'PATCH', body: JSON.stringify({ datos, version: v + 1 }) });
      if (filas.length) { caja.base = datos; caja.version = v + 1; recordar(); }
      else recibir(await traer()); // otro aparato guardó antes: se juntan y se reintenta
    }
    if (pendiente()) throw new Error('sin guardar');
  }
  const subir = () => (cola = cola.then(subirAhora).then(() => estadoNube(''), () => estadoNube('Sin conexión: se guardará más tarde')));

  function estadoNube(t) {
    const el = document.getElementById('estado-nube');
    if (el) el.textContent = t;
  }

  window.ALMACEN = {
    leer: (k, def) => (caja && k in caja.datos ? copia(caja.datos[k]) : def),
    guardar(k, v) { caja.datos[k] = copia(v); recordar(); clearTimeout(espera); espera = setTimeout(subir, 400); },
  };

  // ── Al volver a la pestaña, traer lo último ──────────────────────────
  async function ponerAlDia() {
    if (!sesion || !caja) return;
    try {
      if (pendiente()) await subir();
      const fila = await traer();
      if (fila.version === caja.version) return;
      recibir(fila);
      const escribiendo = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.querySelector('dialog[open]');
      if (!escribiendo) location.reload();
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ponerAlDia(); else if (pendiente()) subir(); });
  window.addEventListener('online', ponerAlDia);

  // ── Entrar y salir ───────────────────────────────────────────────────
  function salirSinMas() { ponerLocal('panel:sesion', null); location.reload(); }
  async function salir() {
    if (pendiente()) await subir();
    if (pendiente() && !confirm('Hay cambios sin guardar en la nube. Si sales ahora se perderán. ¿Salir?')) return;
    ponerLocal('panel:cache', null); salirSinMas();
  }

  const acceso = document.getElementById('acceso');
  const aviso = (t) => { document.getElementById('acceso-aviso').textContent = t; };

  async function arrancar() {
    if (!caja || caja.uid !== sesion.uid) caja = { uid: sesion.uid, datos: {}, base: {}, version: 0 };
    try { recibir(await traer()); }
    catch (e) {
      if (!caja.version) { acceso.hidden = false; aviso('No se han podido leer tus datos. Revisa la conexión y vuelve a cargar.'); return; }
    }
    acceso.hidden = true;
    document.body.classList.remove('bloqueado');
    const s = document.createElement('script');
    s.src = 'js/app.js';
    s.onload = () => { document.getElementById('salir').addEventListener('click', salir); if (pendiente()) subir(); };
    document.body.appendChild(s);
  }

  if (!C.url || !C.clave) { acceso.hidden = false; aviso('Falta conectar con Supabase (js/config.js).'); return; }
  document.getElementById('form-acceso').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    aviso('Entrando…');
    try { await entrar('password', { email: f.get('correo'), password: f.get('clave') }); aviso(''); await arrancar(); }
    catch (e) { aviso(e.estado === 400 ? 'Correo o contraseña incorrectos.' : 'No se ha podido conectar. Puede que el proyecto de Supabase esté en pausa.'); }
  });
  if (sesion) arrancar(); else acceso.hidden = false;
})();
