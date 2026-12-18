// Galería de una edición: tocar una miniatura reemplaza la imagen principal de su tarjeta.
(function () {
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.edicion-thumb');
    if (!b) return;
    var tarjeta = b.closest('.edicion');
    var img = tarjeta && tarjeta.querySelector('.edicion-principal');
    if (!img) return;
    img.src = b.dataset.src;
    img.alt = b.dataset.alt || '';
    tarjeta.querySelectorAll('.edicion-thumb').forEach(function (t) {
      var activa = t === b;
      t.classList.toggle('is-activa', activa);
      t.setAttribute('aria-pressed', activa ? 'true' : 'false');
    });
  });
})();
