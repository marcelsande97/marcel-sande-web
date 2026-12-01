/*
  TRATAMIENTOS · comportamiento
  1. Menú de móvil: «Menú» / «Cerrar».
  2. Paneles «Saber más»: abrir, cerrar (botón, Esc o pulsando fuera).
  3. Aparición de los bloques al hacer scroll (una sola vez).
  Sin JavaScript la página se lee entera; solo no se abren los paneles.
*/
(function () {

  /* ---------- 1. Menú de móvil ---------- */
  var cabecera = document.querySelector('.cabecera');
  var botonMenu = document.querySelector('.menu-boton');

  function menu(abrir) {
    cabecera.dataset.menu = abrir ? 'abierto' : '';
    botonMenu.setAttribute('aria-expanded', abrir);
  }
  botonMenu.addEventListener('click', function () {
    menu(cabecera.dataset.menu !== 'abierto');
  });
  // Se cierra al elegir una opción o con Esc
  cabecera.querySelectorAll('.nav-izquierda a').forEach(function (a) {
    a.addEventListener('click', function () { menu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && cabecera.dataset.menu === 'abierto') { menu(false); botonMenu.focus(); }
  });

  /* ---------- 2. Paneles «Saber más» ---------- */
  function abrir(id) {
    var panel = document.getElementById(id);
    if (panel && panel.showModal) panel.showModal();   // Esc ya lo cierra el navegador
  }

  // Botones normales: data-abre="id-del-panel"
  document.querySelectorAll('[data-abre]').forEach(function (b) {
    b.addEventListener('click', function () { abrir(b.dataset.abre); });
  });

  // Tarjetas regalo con opciones: abre el panel de la opción marcada
  document.querySelectorAll('[data-abre-opcion]').forEach(function (b) {
    b.addEventListener('click', function () {
      var marcada = b.closest('[data-regalo]').querySelector('input:checked');
      if (marcada) abrir(marcada.dataset.panel);
    });
  });

  document.querySelectorAll('.panel').forEach(function (panel) {
    // «Cerrar»
    panel.querySelector('[data-cierra]').addEventListener('click', function () { panel.close(); });
    // Pulsar en el velo oscuro (fuera del panel) también lo cierra
    panel.addEventListener('click', function (e) {
      if (e.target !== panel) return;
      var r = panel.getBoundingClientRect();
      var fuera = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (fuera) panel.close();
    });
  });

  /* ---------- 3. Aparición al hacer scroll ---------- */
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Solo se esconden los bloques que empiezan por debajo de la pantalla al cargar
  var bloques = Array.prototype.filter.call(
    document.querySelectorAll('main > section, .pie'),
    function (b) { return b.getBoundingClientRect().top > window.innerHeight * 0.9; }
  );
  bloques.forEach(function (b) { b.classList.add('aparece'); });

  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      observador.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  bloques.forEach(function (b) { observador.observe(b); });

  // Red de seguridad: al llegar al final o al imprimir, todo visible
  function mostrarTodo() { bloques.forEach(function (b) { b.classList.add('visible'); }); }
  window.addEventListener('scroll', function () {
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) mostrarTodo();
  }, { passive: true });
  window.addEventListener('beforeprint', mostrarTodo);
})();
