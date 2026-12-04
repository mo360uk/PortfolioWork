/* Mo360 Immersive Studio — Shared Navigation Drawer Controller */
(function () {
  function initNav() {
    var ham = document.querySelector('.mo360-site-ham');
    var drawer = document.getElementById('mo360SiteDrawer');
    if (!ham || !drawer) return;

    ham.addEventListener('click', function () {
      var isOpen = drawer.classList.toggle('open');
      ham.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawer.classList.remove('open');
        ham.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        drawer.classList.remove('open');
        ham.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNav);
  } else {
    initNav();
  }
})();
