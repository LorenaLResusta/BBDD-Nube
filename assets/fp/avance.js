/* Avance del alumnado: burbujas de la portada y barra de cada unidad. Datos: fp/avance.html. Igual en todas las webs. */
(function () {
  var KEY = 'fp-avance', RETOS = ['quiz', 'parejas', 'caza'];
  var CATS = [['teoria', 't'], ['practicas', 'phg'], ['juego', 'jm'], ['auto', 'a']];
  function leer(k) { try { var d = JSON.parse(localStorage.getItem(k)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function marcar(u, id, si) {
    var d = leer(KEY), x = d[u] || (d[u] = {});
    if (si) x[id] = 1; else delete x[id];
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  /* Devuelve una función que dice si un paso de la unidad está hecho */
  function hechos(u) {
    var x = leer(KEY)[u] || {}, j = leer('fp-progreso')[u] || {};
    return function (id) { return id[0] === 'j' ? RETOS.every(function (r) { return j[r] != null; }) : !!x[id]; };
  }
  function pct(n, t) { return n >= t ? 100 : n ? Math.max(1, Math.floor(n * 100 / t)) : 0; }
  function total(T, n, t) { return T.pasos.replace('%d', n).replace('%t', t) + ' (' + pct(n, t) + ' %)'; }
  function datos(el) { return JSON.parse(el.querySelector('script[type="application/json"]').textContent); }

  var pintar = [];
  function repinta() { pintar.forEach(function (f) { f(); }); }

  var home = document.querySelector('[data-fpv-home]');
  if (home) {
    var H = datos(home), lis = home.querySelectorAll('ol li');
    var h2 = document.querySelector('article h2');
    if (h2) h2.before(home);
    pintar.push(function () {
      var n = 0, t = 0;
      H.us.forEach(function (u, i) {
        var h = u.p.filter(hechos(u.k)).length, p = pct(h, u.p.length), b = lis[i].querySelector('.fpv-b'), num = b.firstChild;
        n += h; t += u.p.length;
        num.dataset.n = num.dataset.n || num.textContent;
        b.style.setProperty('--p', p);
        b.classList.toggle('ok', p === 100);
        num.textContent = p === 100 ? '✓' : num.dataset.n;
        lis[i].querySelector('[data-fpv-pct]').textContent = p + ' %';
      });
      home.querySelector('[data-fpv-tot]').textContent = total(H.T, n, t);
    });
    home.hidden = false;
  }

  var ud = document.querySelector('[data-fpv-ud]');
  if (ud) {
    var U = datos(ud), T = U.T, barra = ud.querySelector('.fpv-barra'), lista = ud.querySelector('.fpv-chips'), chips = [];
    CATS.forEach(function (c) {
      var ps = U.pasos.filter(function (p) { return c[1].indexOf(p.i[0]) >= 0; });
      if (!ps.length) return;
      var li = document.createElement('li'), a = document.createElement('a');
      li.appendChild(a); lista.appendChild(li); chips.push([T[c[0]], ps, a]);
    });
    pintar.push(function () {
      var si = hechos(U.k), n = U.pasos.filter(function (p) { return si(p.i); }).length, p = pct(n, U.pasos.length);
      ud.querySelector('[data-fpv-tot]').textContent = total(T, n, U.pasos.length);
      barra.setAttribute('aria-valuenow', p); barra.firstChild.style.width = p + '%';
      chips.forEach(function (c) {
        var falta = c[1].filter(function (x) { return !si(x.i); }), h = c[1].length - falta.length;
        c[2].href = (falta[0] || c[1][0]).u;   /* lleva a lo primero que falta */
        c[2].className = falta.length ? '' : 'ok';
        c[2].textContent = (falta.length ? '' : '✓ ') + c[0] + ': ' + h + ' ' + T.de + ' ' + c[1].length;
      });
    });
    var boton = function (id, texto, textoSi) {
      var d = document.createElement('div'), b = document.createElement('button'), s = document.createElement('span');
      d.className = 'fpv-m'; b.type = 'button'; d.append(b, s); d.dataset.fpvPaso = id;
      b.onclick = function () { marcar(U.k, id, !hechos(U.k)(id)); repinta(); };
      pintar.push(function () {
        var ok = hechos(U.k)(id);
        b.className = ok ? 'ok' : ''; b.textContent = ok ? '✓ ' + textoSi : texto;
        s.textContent = ok ? ud.querySelector('[data-fpv-tot]').textContent : '';
      });
      return d;
    };
    var fichas = document.querySelectorAll('.sad-practica, .bd-practica'), quiz = document.querySelectorAll('.sad-quiz, .bd-quiz');
    var fin = document.querySelector('[data-fpv-fin]'), nf = 0, nq = 0;
    U.pasos.forEach(function (p) {
      if (p.u !== U.aqui) return;
      var c = p.i[0], el;
      if (c === 'p') { el = fichas[nf++]; if (el) el.append(boton(p.i, T.hecha, T.hechaSi)); }
      else if (c === 'h') { el = document.getElementById(p.i.split(':').slice(2).join(':')); if (el) el.after(boton(p.i, T.hecha, T.hechaSi)); }
      else if (c === 'a') {
        el = quiz[nq++];
        /* Cuenta al corregirla con todas las preguntas respondidas */
        if (el) el.addEventListener('click', function (ev) {
          if (!ev.target.closest('[data-quiz-check]')) return;
          var todas = Array.prototype.every.call(el.querySelectorAll('fieldset'), function (f) { return f.querySelector('input:checked'); });
          if (todas) { marcar(U.k, p.i, true); repinta(); }
        });
      }
      else if (c !== 'j' && fin) {
        fin.append(c === 't' ? boton(p.i, T.leida, T.leidaSi) : c === 'm' ? boton(p.i, T.jugado, T.jugadoSi) : boton(p.i, T.hecha, T.hechaSi));
        fin.hidden = false;
      }
    });
    /* El juego guarda su marca por su cuenta: se relee después de cada clic en él */
    document.querySelectorAll('[data-fpj]').forEach(function (j) { j.addEventListener('click', function () { setTimeout(repinta, 0); }); });
    ud.hidden = false;
  }
  repinta();
  addEventListener('pageshow', repinta);
  addEventListener('storage', repinta);
})();
