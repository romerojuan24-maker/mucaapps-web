// Menú móvil, filtros del catálogo y formulario de contacto (sin backend: abre el correo).
(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('nav.main');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var filters = document.querySelectorAll('.filters button');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var fam = f.getAttribute('data-fam');
      filters.forEach(function (o) { o.setAttribute('aria-pressed', o === f ? 'true' : 'false'); });
      document.querySelectorAll('[data-familia]').forEach(function (c) {
        c.hidden = !(fam === 'todas' || c.getAttribute('data-familia') === fam);
      });
    });
  });

  var form = document.querySelector('form.contact');
  if (form) {
    var params = new URLSearchParams(location.search);
    var pre = params.get('producto');
    if (pre && form.product_interest) form.product_interest.value = pre;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.form-msg');
      if (form.empresa_web.value) return; // anti-spam (honeypot)
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var sel = form.product_interest;
      var prod = sel.options[sel.selectedIndex].text;
      var body = [
        'Nombre: ' + form.nombre.value,
        'Negocio: ' + form.negocio.value,
        'Correo: ' + form.correo.value,
        'Teléfono: ' + form.telefono.value,
        'Me interesa: ' + prod,
        'Origen: sitio web mucaapps.com',
        '',
        form.mensaje.value,
        '',
        'Acepto el aviso de privacidad de MUCA Apps.'
      ].join('\n');
      location.href = 'mailto:contacto@mucaapps.com?subject=' + encodeURIComponent('Interés en ' + prod) + '&body=' + encodeURIComponent(body);
      if (msg) msg.textContent = 'Se abrió tu correo con el mensaje listo. Solo envíalo. Si no se abrió, escríbenos a contacto@mucaapps.com.';
    });
  }
})();
