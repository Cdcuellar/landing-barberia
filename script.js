/* =========================================================
   Barbería El Clásico — interacción
   ========================================================= */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '573000000000';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Año actual en el pie ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Encabezado que cambia al hacer scroll ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menú hamburguesa ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu-principal');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    if (open) header.classList.add('is-scrolled');
    else onScroll();
  }

  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Si se agranda la pantalla con el menú abierto, se cierra
  window.matchMedia('(min-width: 960px)').addEventListener('change', function (mq) {
    if (mq.matches) setMenu(false);
  });

  /* ---------- Desplazamiento suave en enlaces internos ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (id.length < 2) return; // enlaces "#" de ejemplo
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id);
    });
  });

  /* ---------- Aparición al hacer scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');

  // Pequeño escalonado para elementos hermanos (tarjetas, galería…)
  reveals.forEach(function (el) {
    var parent = el.parentElement;
    var siblings = Array.prototype.filter.call(parent.children, function (c) {
      return c.classList.contains('reveal');
    });
    if (siblings.length > 1) {
      el.style.setProperty('--reveal-delay', (siblings.indexOf(el) % 3) * 90 + 'ms');
    }
  });

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Galería con vista ampliada ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbCaption = document.getElementById('lightbox-caption');
  var galleryBtns = Array.prototype.slice.call(document.querySelectorAll('.gallery-btn'));
  var current = 0;
  var lastFocus = null;

  function showImage(index) {
    current = (index + galleryBtns.length) % galleryBtns.length;
    var btn = galleryBtns[current];
    var thumb = btn.querySelector('img');
    lbImg.src = btn.dataset.full;
    lbImg.alt = thumb.alt;
    lbCaption.textContent = thumb.alt + ' · ' + (current + 1) + ' de ' + galleryBtns.length;
  }

  function openLightbox(index) {
    lastFocus = document.activeElement;
    showImage(index);
    if (typeof lightbox.showModal === 'function') lightbox.showModal();
    else lightbox.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.lb-close').focus();
  }

  function closeLightbox() {
    if (typeof lightbox.close === 'function') lightbox.close();
    else lightbox.removeAttribute('open');
  }

  lightbox.addEventListener('close', function () {
    document.body.style.overflow = '';
    lbImg.src = '';
    if (lastFocus) lastFocus.focus();
  });

  galleryBtns.forEach(function (btn, i) {
    btn.setAttribute('aria-label', 'Ampliar foto: ' + btn.querySelector('img').alt);
    btn.addEventListener('click', function () { openLightbox(i); });
  });

  lightbox.querySelector('.lb-close').addEventListener('click', closeLightbox);
  lightbox.querySelector('.lb-prev').addEventListener('click', function () { showImage(current - 1); });
  lightbox.querySelector('.lb-next').addEventListener('click', function () { showImage(current + 1); });

  // Clic fuera de la foto cierra
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox || e.target.classList.contains('lightbox-figure')) closeLightbox();
  });

  lightbox.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') showImage(current - 1);
    if (e.key === 'ArrowRight') showImage(current + 1);
  });

  // Deslizar con el dedo en celular
  var touchX = null;
  lightbox.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showImage(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Horario: resaltar hoy y decir si está abierto ---------- */
  var now = new Date();
  var day = now.getDay(); // 0 = domingo
  var todayRow = document.querySelector('.hours-table tr[data-days="' + day + '"]');
  if (todayRow) todayRow.classList.add('is-today');

  var hour = now.getHours() + now.getMinutes() / 60;
  var closing = day === 0 ? 14 : 20;
  var isOpen = hour >= 9 && hour < closing;
  var status = document.getElementById('hours-status');
  if (status) {
    status.textContent = isOpen
      ? 'Abierto ahora · cerramos a las ' + (day === 0 ? '2:00 p. m.' : '8:00 p. m.')
      : 'Cerrado ahora · abrimos a las 9:00 a. m.';
    status.classList.add(isOpen ? 'is-open' : 'is-closed');
  }

  /* ---------- Formulario → WhatsApp ---------- */
  var form = document.getElementById('contact-form');
  var formStatus = document.getElementById('form-status');
  var dateInput = document.getElementById('f-fecha');

  function toISODate(d) {
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }
  var todayISO = toISODate(now);
  dateInput.min = todayISO;

  var validators = {
    nombre: function (v) {
      v = v.trim();
      if (!v) return 'Escribe tu nombre.';
      if (v.length < 3) return 'El nombre debe tener al menos 3 letras.';
      if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/.test(v)) return 'Usa solo letras y espacios.';
      return '';
    },
    telefono: function (v) {
      var digits = v.replace(/\D/g, '');
      if (digits.indexOf('57') === 0 && digits.length === 12) digits = digits.slice(2);
      if (!digits) return 'Escribe tu número de teléfono.';
      if (!/^3\d{9}$/.test(digits)) return 'Ingresa un celular colombiano de 10 dígitos (ej. 300 000 0000).';
      return '';
    },
    servicio: function (v) {
      return v ? '' : 'Elige un servicio.';
    },
    fecha: function (v) {
      if (!v) return 'Elige una fecha.';
      if (v < todayISO) return 'La fecha no puede ser anterior a hoy.';
      return '';
    }
  };

  function validateField(name) {
    var input = form.elements[name];
    var msg = validators[name](input.value);
    var field = input.closest('.field');
    var errorEl = document.getElementById('e-' + name);
    field.classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    errorEl.textContent = msg;
    return !msg;
  }

  Object.keys(validators).forEach(function (name) {
    var input = form.elements[name];
    input.addEventListener('blur', function () {
      if (input.value) validateField(name);
    });
    input.addEventListener('input', function () {
      if (input.closest('.field').classList.contains('has-error')) validateField(name);
    });
  });

  function formatDate(iso) {
    var parts = iso.split('-');
    var d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
    return d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstInvalid = null;
    Object.keys(validators).forEach(function (name) {
      if (!validateField(name) && !firstInvalid) firstInvalid = form.elements[name];
    });

    if (firstInvalid) {
      formStatus.textContent = 'Revisa los campos marcados.';
      firstInvalid.focus();
      return;
    }

    var data = new FormData(form);
    var lines = [
      'Hola, Barbería El Clásico. Quiero reservar un turno:',
      '',
      '• Nombre: ' + data.get('nombre').trim(),
      '• Teléfono: ' + data.get('telefono').trim(),
      '• Servicio: ' + data.get('servicio'),
      '• Fecha: ' + formatDate(data.get('fecha'))
    ];
    var msg = (data.get('mensaje') || '').trim();
    if (msg) lines.push('• Mensaje: ' + msg);

    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
    var win = window.open(url, '_blank');
    if (win) win.opener = null;
    else window.location.href = url; // por si el navegador bloquea la ventana nueva

    formStatus.textContent = '¡Listo! Abrimos WhatsApp con tu mensaje. Solo tienes que enviarlo.';
    form.reset();
  });
})();
