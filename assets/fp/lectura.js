/* Ayudas de lectura comunes a las webs de FP (mismo archivo en todas):
   - insignias de RA con un color fijo por RA en las tarjetas de unidad y en la tabla «Relación entre unidades y RA»;
   - esa tabla con celdas tintadas, leyenda con muestras y, en móvil, una lista por unidad;
   - tablas «Característica | Valor» marcadas para apilarse en móvil;
   - en el índice lateral, la sección visible resaltada. */
(function () {
  var RA = /^RA\s?(\d{1,2})$/i;
  function insignia(n, tipo) {
    var s = document.createElement('span');
    s.className = 'fp-ra' + (tipo ? ' fp-ra-' + tipo : '');
    s.style.setProperty('--ra', 'var(--ra-' + (((+n - 1) % 10) + 1) + ')');
    s.textContent = 'RA' + n;
    return s;
  }
  function tarjetas() {
    document.querySelectorAll('.bd-card-ra,.sad-card-ra').forEach(function (el) {
      var txt = el.textContent.trim(), partes = txt.split(/\s*[·,]\s*/), ras = [];
      partes.forEach(function (p) { var m = p.match(RA); if (m) ras.push(m[1]); });
      var card = el.closest('.bd-card,.sad-card');
      if (!ras.length) { el.classList.add('fp-horas'); return; }
      el.textContent = '';
      el.classList.add('fp-ras');
      ras.forEach(function (n) { el.appendChild(insignia(n)); });
      if (card) { card.classList.add('fp-card'); card.style.setProperty('--ra', 'var(--ra-' + (((+ras[0] - 1) % 10) + 1) + ')'); }
    });
  }
  function tablaRA(t) {
    var ths = t.querySelectorAll('thead th');
    if (ths.length < 3) return;
    var cols = [];
    ths.forEach(function (th, i) { var m = th.textContent.trim().match(RA); if (m) cols[i] = m[1]; });
    if (cols.filter(Boolean).length < 2) return;
    t.classList.add('fp-tra');
    ths.forEach(function (th, i) { if (cols[i]) { th.textContent = ''; th.appendChild(insignia(cols[i])); } });
    var lista = document.createElement('ul');
    lista.className = 'fp-tra-lista';
    t.querySelectorAll('tbody tr').forEach(function (tr) {
      var li = document.createElement('li'), nom = document.createElement('span'), ras = document.createElement('span');
      ras.className = 'fp-ras';
      Array.prototype.forEach.call(tr.children, function (td, i) {
        if (i === 0) { nom.innerHTML = td.innerHTML; return; }
        if (!cols[i]) return;
        var v = td.textContent.trim();
        td.style.setProperty('--ra', 'var(--ra-' + (((+cols[i] - 1) % 10) + 1) + ')');
        if (v === '●') { td.classList.add('fp-p'); td.setAttribute('aria-label', 'principal'); ras.appendChild(insignia(cols[i])); }
        else if (v === '○') { td.classList.add('fp-s'); td.setAttribute('aria-label', 'secundaria'); ras.appendChild(insignia(cols[i], 's')); }
      });
      li.appendChild(nom); li.appendChild(ras); lista.appendChild(li);
    });
    t.after(lista);
    /* Leyenda: «● contribución principal · ○ contribución secundaria» con muestras */
    var p = lista.nextElementSibling;
    if (p && p.tagName === 'P' && /^\s*●/.test(p.textContent)) {
      p.classList.add('fp-tra-ley');
      p.innerHTML = p.innerHTML.replace('●', '<i class="fp-m fp-m-p" aria-hidden="true"></i>').replace('○', '<i class="fp-m fp-m-s" aria-hidden="true"></i>');
    }
  }
  /* Celdas que solo contienen RA («RA6 · RA2»), p. ej. en el reparto de horas: insignias */
  function celdasRA(t) {
    t.querySelectorAll('td').forEach(function (td) {
      var v = td.textContent.trim();
      if (!/^RA\s?\d{1,2}(\s*[·,]\s*RA\s?\d{1,2})*$/i.test(v)) return;
      var c = document.createElement('span'); c.className = 'fp-ras';
      v.split(/\s*[·,]\s*/).forEach(function (p) { c.appendChild(insignia(p.match(RA)[1])); });
      td.textContent = ''; td.appendChild(c);
    });
  }
  function tablaKV(t) {
    var filas = t.querySelectorAll('tbody tr');
    if (!filas.length || t.querySelectorAll('thead th').length !== 2) return;
    for (var i = 0; i < filas.length; i++) {
      var td = filas[i].children[0];
      if (!td || filas[i].children.length !== 2 || !td.querySelector('strong')) return;
    }
    t.classList.add('fp-kv');
  }
  function indice() {
    var enl = document.querySelectorAll('#TableOfContents a[href^="#"]');
    if (!enl.length) return;
    var mapa = {};
    enl.forEach(function (a) {
      var id = decodeURIComponent(a.getAttribute('href').slice(1)), h = document.getElementById(id);
      if (h) mapa[id] = { a: a, h: h };
    });
    var ids = Object.keys(mapa);
    function marca() {
      var act = null;
      for (var i = 0; i < ids.length; i++) {
        if (mapa[ids[i]].h.getBoundingClientRect().top < window.innerHeight * 0.35) act = ids[i];
      }
      ids.forEach(function (id) { mapa[id].a.classList.toggle('fp-on', id === act); });
    }
    var pend = false;
    window.addEventListener('scroll', function () {
      if (pend) return; pend = true;
      requestAnimationFrame(function () { pend = false; marca(); });
    }, { passive: true });
    marca();
  }
  function iniciar() {
    tarjetas();
    document.querySelectorAll('.markdown table, #R-body-inner table').forEach(function (t) { tablaRA(t); if (!t.classList.contains('fp-tra')) { tablaKV(t); celdasRA(t); } });
    indice();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
