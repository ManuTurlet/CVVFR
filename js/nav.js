/** Sous-menus : clic / clavier, fermeture au clic extérieur et à Échap */
(function () {
  const groups = Array.from(document.querySelectorAll('.has-sub'));
  function closeAll(except) {
    groups.forEach(function (g) {
      if (g !== except) {
        g.classList.remove('open');
        g.querySelector('.sub-toggle').setAttribute('aria-expanded', 'false');
      }
    });
  }
  groups.forEach(function (g) {
    const btn = g.querySelector('.sub-toggle');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const open = !g.classList.contains('open');
      closeAll(g);
      g.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', function () { closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
})();
