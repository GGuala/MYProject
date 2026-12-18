// Ediciones: miniaturas que cambian la imagen principal y visor a pantalla completa.
(function () {
  var visor = null, img, pie, cuenta, ant, sig, lista = [], actual = 0, origen = null;

  function armar(d) {
    visor = document.createElement('div');
    visor.className = 'lb';
    visor.hidden = true;
    visor.setAttribute('role', 'dialog');
    visor.setAttribute('aria-modal', 'true');
    visor.setAttribute('aria-label', d.visor || '');
    visor.innerHTML =
      '<button class="lb-cerrar" aria-label="' + (d.cerrar || '') + '"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1l14 14M15 1L1 15" stroke="currentColor" stroke-width="1.2"/></svg></button>' +
      '<button class="lb-ant" aria-label="' + (d.ant || '') + '"><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M18 6H2M7 1L2 6l5 5" stroke="currentColor" stroke-width="1.4" fill="none"/></svg></button>' +
      '<figure class="lb-figura"><img alt="" /><figcaption><span class="lb-pie"></span><span class="lb-cuenta"></span></figcaption></figure>' +
      '<button class="lb-sig" aria-label="' + (d.sig || '') + '"><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M0 6h16M11 1l5 5-5 5" stroke="currentColor" stroke-width="1.4" fill="none"/></svg></button>';
    document.body.appendChild(visor);
    img = visor.querySelector('img');
    pie = visor.querySelector('.lb-pie');
    cuenta = visor.querySelector('.lb-cuenta');
    ant = visor.querySelector('.lb-ant');
    sig = visor.querySelector('.lb-sig');
    visor.querySelector('.lb-cerrar').addEventListener('click', cerrar);
    ant.addEventListener('click', function () { mostrar(actual - 1); });
    sig.addEventListener('click', function () { mostrar(actual + 1); });
    visor.addEventListener('click', function (e) { if (e.target === visor) cerrar(); });
    document.addEventListener('keydown', function (e) {
      if (visor.hidden) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowLeft' && lista.length > 1) mostrar(actual - 1);
      if (e.key === 'ArrowRight' && lista.length > 1) mostrar(actual + 1);
    });
  }

  function mostrar(i) {
    actual = (i + lista.length) % lista.length;
    img.src = lista[actual].full;
    img.alt = lista[actual].alt;
    pie.textContent = lista[actual].alt;
    cuenta.textContent = lista.length > 1 ? (actual + 1) + ' / ' + lista.length : '';
  }

  function abrir(tarjeta, caja) {
    var thumbs = Array.prototype.slice.call(tarjeta.querySelectorAll('.edicion-thumb'));
    var principal = tarjeta.querySelector('.edicion-principal');
    if (thumbs.length) {
      lista = thumbs.map(function (t) { return { full: t.dataset.full, alt: t.dataset.alt || '' }; });
      actual = Math.max(0, thumbs.findIndex(function (t) { return t.classList.contains('is-activa'); }));
    } else {
      lista = [{ full: principal.dataset.full || principal.src, alt: principal.alt }];
      actual = 0;
    }
    if (!visor) armar(caja.dataset);
    ant.hidden = sig.hidden = lista.length < 2;
    origen = document.activeElement;
    mostrar(actual);
    visor.hidden = false;
    document.body.style.overflow = 'hidden';
    visor.querySelector('.lb-cerrar').focus();
  }

  function cerrar() {
    visor.hidden = true;
    document.body.style.overflow = '';
    if (origen) origen.focus();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.edicion-thumb');
    if (b) {
      var tarjeta = b.closest('.edicion');
      var principal = tarjeta && tarjeta.querySelector('.edicion-principal');
      if (!principal) return;
      principal.src = b.dataset.src;
      principal.dataset.full = b.dataset.full || b.dataset.src;
      principal.alt = b.dataset.alt || '';
      tarjeta.querySelectorAll('.edicion-thumb').forEach(function (t) {
        var activa = t === b;
        t.classList.toggle('is-activa', activa);
        t.setAttribute('aria-pressed', activa ? 'true' : 'false');
      });
      return;
    }
    var caja = e.target.closest('.edicion-img');
    if (caja) abrir(caja.closest('.edicion'), caja);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var caja = e.target.closest && e.target.closest('.edicion-img');
    if (caja) { e.preventDefault(); abrir(caja.closest('.edicion'), caja); }
  });
})();
