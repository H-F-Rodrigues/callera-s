/* =============================================================
   CALL — interações mínimas (sem dependências)
   - Sombra do header ao rolar
   - Menu mobile acessível (Esc, foco e clique fora)
   - Acordeão do FAQ com aria-expanded
   - Fade/slide discreto ao entrar na tela
   Todo o conteúdo textual permanece no HTML.
   ============================================================= */
(function () {
  'use strict';

  /* ---------- Header: sombra ao rolar ---------- */
  var header = document.querySelector('[data-header]');

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------- Menu mobile ---------- */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var nav = document.getElementById('menu-principal');
  var body = document.body;
  var desktop = window.matchMedia('(min-width: 1024px)');

  function getHeaderFocusables() {
    if (!header) return [];
    return Array.prototype.slice
      .call(header.querySelectorAll('a[href], button:not([disabled])'))
      .filter(function (el) {
        return el.offsetParent !== null;
      });
  }

  function closeNav(returnFocus) {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menu');
    body.classList.remove('nav-open');
    if (returnFocus) navToggle.focus();
  }

  function openNav() {
    if (!nav || !navToggle) return;
    nav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Fechar menu');
    body.classList.add('nav-open');
    var firstLink = nav.querySelector('a[href]');
    if (firstLink) {
      /* Força o recálculo de estilo para o link deixar de estar hidden */
      void nav.offsetHeight;
      firstLink.focus({ preventScroll: true });
    }
  }

  if (nav && navToggle) {
    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeNav(true);
      } else {
        openNav();
      }
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav(false);
    });

    document.addEventListener('click', function (event) {
      if (!body.classList.contains('nav-open')) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav(false);
    });

    document.addEventListener('keydown', function (event) {
      if (!body.classList.contains('nav-open')) return;

      if (event.key === 'Escape') {
        closeNav(true);
        return;
      }

      if (event.key !== 'Tab') return;

      var focusables = getHeaderFocusables();
      if (!focusables.length) return;

      var first = focusables[0];
      var last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    var onDesktopChange = function (event) {
      if (event.matches) closeNav(false);
    };

    if (desktop.addEventListener) {
      desktop.addEventListener('change', onDesktopChange);
    } else {
      desktop.addListener(onDesktopChange);
    }
  }

  /* ---------- Acordeão do FAQ ---------- */
  var accordion = document.querySelector('[data-accordion]');

  if (accordion) {
    var triggers = Array.prototype.slice.call(
      accordion.querySelectorAll('.faq__trigger')
    );

    function setPanelState(trigger, expanded) {
      var panel = document.getElementById(trigger.getAttribute('aria-controls'));
      trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      if (panel) panel.hidden = !expanded;
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var isOpen = trigger.getAttribute('aria-expanded') === 'true';

        triggers.forEach(function (other) {
          if (other !== trigger) setPanelState(other, false);
        });

        setPanelState(trigger, !isOpen);
      });

      trigger.addEventListener('keydown', function (event) {
        var index = triggers.indexOf(trigger);

        if (event.key === 'ArrowDown') {
          event.preventDefault();
          triggers[(index + 1) % triggers.length].focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          triggers[(index - 1 + triggers.length) % triggers.length].focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          triggers[0].focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          triggers[triggers.length - 1].focus();
        }
      });
    });
  }

  /* ---------- Fade/slide ao entrar na tela ---------- */
  var revealEls = Array.prototype.slice.call(
    document.querySelectorAll('[data-reveal]')
  );
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealEls.length) {
    /* Escalona a entrada dos irmãos de uma mesma grade */
    revealEls.forEach(function (el) {
      if (!el.parentElement) return;
      var siblings = Array.prototype.filter.call(
        el.parentElement.children,
        function (child) {
          return child.hasAttribute && child.hasAttribute('data-reveal');
        }
      );
      var index = siblings.indexOf(el);
      if (index > 0) {
        el.style.setProperty('--rd', Math.min(index * 80, 320) + 'ms');
      }
    });

    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
      );

      revealEls.forEach(function (el) {
        observer.observe(el);
      });
    }
  }
})();
