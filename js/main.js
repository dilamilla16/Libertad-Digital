/* ═══════════════════════════════════════════════
   Libertad-Digital — main.js
   JS global compartido por todas las páginas
═══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. NAV SCROLL SHADOW ── */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }

  /* ── 2. MARCAR ENLACE ACTIVO ── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ── 3. MENÚ HAMBURGUESA ── */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    // Cerrar al hacer click en un enlace
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // Cerrar con tecla Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ── 4. SCROLL REVEAL ── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ── 5. CONTADORES ANIMADOS ── */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = +el.dataset.count;
        const suffix = el.dataset.suffix || '+';
        let current = 0;
        const duration = 1400;
        const steps = 60;
        const increment = target / steps;
        const interval = duration / steps;

        const timer = setInterval(() => {
          current = Math.min(current + increment, target);
          el.textContent = Math.round(current) + suffix;
          if (current >= target) clearInterval(timer);
        }, interval);

        counterObserver.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(c => counterObserver.observe(c));
  }

  /* ── 6. CONTADOR DE CARACTERES (FORMULARIO CONTACTO) ── */
  const textareaEl = document.getElementById('mensaje');
  const charCountEl = document.getElementById('charCount');
  const maxChars = 500;

  if (textareaEl && charCountEl) {
    // Actualizar contador al escribir
    textareaEl.addEventListener('input', () => {
      const currentLength = textareaEl.value.length;
      charCountEl.textContent = `${currentLength} / ${maxChars}`;
      
      // Cambiar color si se alcanza el límite
      if (currentLength >= maxChars) {
        charCountEl.style.color = 'var(--gold-dk)';
      } else if (currentLength > maxChars * 0.8) {
        charCountEl.style.color = 'var(--gold)';
      } else {
        charCountEl.style.color = 'var(--ash)';
      }
    });

    // Prevenir escribir más del límite
    textareaEl.addEventListener('keypress', (e) => {
      if (textareaEl.value.length >= maxChars) {
        e.preventDefault();
      }
    });

    // Prevenir pegado que exceda el límite
    textareaEl.addEventListener('paste', (e) => {
      setTimeout(() => {
        if (textareaEl.value.length > maxChars) {
          textareaEl.value = textareaEl.value.substring(0, maxChars);
          const event = new Event('input', { bubbles: true });
          textareaEl.dispatchEvent(event);
        }
      }, 0);
    });
  }

  /* ── 7. VALIDACIÓN DEL FORMULARIO CONTACTO ── */
  const form = document.getElementById('contactForm');
  
  if (form) {
    // Validar en tiempo real
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    inputs.forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('change', () => validateField(input));
    });

    // Envío del formulario
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Validar todos los campos
      let isValid = true;
      inputs.forEach(input => {
        if (!validateField(input)) {
          isValid = false;
        }
      });

      if (!isValid) return;

      // Mostrar estado de envío
      const submitBtn = document.getElementById('submitBtn');
      const submitText = submitBtn.querySelector('.submit-text');
      const submitLoading = submitBtn.querySelector('.submit-loading');

      submitBtn.disabled = true;
      submitText.style.display = 'none';
      submitLoading.style.display = 'inline';

      // Preparar datos
      const formData = new FormData(form);
      const data = {
        nombre: formData.get('nombre'),
        email: formData.get('email'),
        telefono: formData.get('telefono'),
        empresa: formData.get('empresa'),
        servicio: formData.get('servicio'),
        presupuesto: formData.get('presupuesto'),
        mensaje: formData.get('mensaje')
      };

      try {
        // Aquí iría la lógica para enviar a un servidor
        // Por ahora, simulamos un envío exitoso
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Mostrar mensaje de éxito
        form.style.display = 'none';
        document.getElementById('formSuccess').style.display = 'block';

        // Log para verificar
        console.log('Formulario enviado:', data);

      } catch (error) {
        alert('Error al enviar el formulario. Intenta nuevamente.');
        console.error('Error:', error);
      } finally {
        submitBtn.disabled = false;
        submitText.style.display = 'inline';
        submitLoading.style.display = 'none';
      }
    });
  }

  /* ── FUNCIÓN DE VALIDACIÓN ── */
  function validateField(field) {
    const errorId = field.id + 'Error';
    const errorEl = document.getElementById(errorId);

    if (!errorEl) return true;

    let isValid = true;

    if (field.type === 'email') {
      isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
    } else if (field.type === 'text' || field.tagName === 'TEXTAREA') {
      isValid = field.value.trim().length > 0;
    } else if (field.tagName === 'SELECT') {
      isValid = field.value !== '';
    } else if (field.type === 'checkbox') {
      isValid = field.checked;
    }

    if (isValid) {
      errorEl.style.display = 'none';
      field.classList.remove('error');
    } else {
      errorEl.style.display = 'block';
      field.classList.add('error');
    }

    return isValid;
  }

  /* ── 8. FILTRO DE PROYECTOS ── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const noResults = document.getElementById('noResults');

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Actualizar botón activo
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Obtener filtro seleccionado
        const filterValue = btn.getAttribute('data-filter');

        // Filtrar proyectos
        let visibleCount = 0;
        projectCards.forEach(card => {
          const category = card.getAttribute('data-category');
          if (filterValue === 'all' || category === filterValue) {
            card.style.display = 'block';
            card.classList.add('visible');
            visibleCount++;
          } else {
            card.style.display = 'none';
            card.classList.remove('visible');
          }
        });

        // Mostrar/ocultar mensaje de sin resultados
        if (noResults) {
          noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }
      });
    });
  }

});
