/* =========================================================
   Woodtech — main script
   ========================================================= */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll reveal ---------- */
  var revealItems = document.querySelectorAll('[data-reveal]');

  if (revealItems.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach(function (item) {
        item.classList.add('is-visible');
      });
    } else {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          var target = entry.target;
          var delay = target.getAttribute('data-reveal-delay');

          if (delay) {
            target.style.transitionDelay = delay + 'ms';
          }

          target.classList.add('is-visible');
          revealObserver.unobserve(target);
        });
      }, {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.12
      });

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    }
  }

  /* ---------- Hero slider ---------- */
  var slider = document.querySelector('.hero__slider');

  if (slider) {
    var slides = Array.prototype.slice.call(document.querySelectorAll('.hero__slide'));
    var currentEl = slider.querySelector('.slider__current');
    var progressEl = slider.querySelector('.slider__progress');
    var prevBtn = slider.querySelector('.slider__arrow--prev');
    var nextBtn = slider.querySelector('.slider__arrow--next');

    var current = 0;
    var timer = null;
    var AUTOPLAY_DELAY = 7000;

    var pad = function (num) {
      return num < 10 ? '0' + num : String(num);
    };

    var render = function () {
      slides.forEach(function (slide, index) {
        slide.classList.toggle('is-active', index === current);
      });

      if (currentEl) currentEl.textContent = pad(current + 1);

      if (progressEl) {
        progressEl.style.width = ((current + 1) / slides.length) * 100 + '%';
      }
    };

    var stopAutoplay = function () {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    var startAutoplay = function () {
      if (prefersReducedMotion || slides.length < 2) return;

      stopAutoplay();
      timer = window.setInterval(function () {
        current = current === slides.length - 1 ? 0 : current + 1;
        render();
      }, AUTOPLAY_DELAY);
    };

    var goTo = function (index) {
      if (slides.length < 2) return;

      current = (index + slides.length) % slides.length;
      render();
      startAutoplay();
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(current - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(current + 1);
      });
    }

    slider.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') goTo(current - 1);
      if (event.key === 'ArrowRight') goTo(current + 1);
    });

    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', startAutoplay);
    slider.addEventListener('focusin', stopAutoplay);
    slider.addEventListener('focusout', startAutoplay);

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });

    render();
    startAutoplay();
  }

  /* ---------- Mobile navigation ---------- */
  var burger = document.querySelector('.burger');
  var mobileNav = document.querySelector('.mobile-nav');

  if (burger && mobileNav) {
    var mobileLinks = mobileNav.querySelectorAll('a');
    var menuLastFocused = null;

    var getMenuFocusables = function () {
      return [burger].concat(Array.prototype.slice.call(mobileNav.querySelectorAll('a[href], button:not([disabled])')));
    };

    var setMenu = function (isOpen) {
      var wasOpen = mobileNav.classList.contains('is-open');

      burger.classList.toggle('is-open', isOpen);
      mobileNav.classList.toggle('is-open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
      burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
      document.body.classList.toggle('is-locked', isOpen);
      document.body.classList.toggle('is-menu-open', isOpen);

      if (isOpen && !wasOpen) {
        menuLastFocused = document.activeElement;

        var menuItems = getMenuFocusables();

        if (menuItems.length > 1) {
          menuItems[1].focus();
        }
      } else if (!isOpen && wasOpen && menuLastFocused) {
        menuLastFocused.focus();
        menuLastFocused = null;
      }
    };

    burger.addEventListener('click', function () {
      setMenu(!mobileNav.classList.contains('is-open'));
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (!mobileNav.classList.contains('is-open')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        setMenu(false);
        return;
      }

      if (event.key !== 'Tab') return;

      var focusables = getMenuFocusables();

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

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024) setMenu(false);
    });
  }

  /* ---------- Sliding navigation indicator ---------- */
  var desktopNavs = document.querySelectorAll('.nav');

  desktopNavs.forEach(function (nav) {
    var list = nav.querySelector('.nav__list');

    if (!list) return;

    var links = Array.prototype.slice.call(list.querySelectorAll('.nav__link'));

    if (!links.length) return;

    var indicator = document.createElement('span');
    indicator.className = 'nav__indicator';
    indicator.setAttribute('aria-hidden', 'true');
    list.insertBefore(indicator, list.firstChild);
    nav.classList.add('has-indicator');

    var currentLink = null;
    var navTimer = null;
    var hasInteracted = false;

    var placeIndicator = function (link, animate) {
      if (!link) return;

      currentLink = link;

      if (!link.offsetWidth) return;

      if (!animate) indicator.style.transition = 'none';

      indicator.style.width = link.offsetWidth + 'px';
      indicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';

      if (!animate) {
        /* Apply the position instantly before transitions are re-enabled */
        void indicator.offsetWidth;
        indicator.style.transition = '';
      }

      indicator.classList.add('is-ready');
    };

    var setActive = function (link) {
      links.forEach(function (item) {
        var isActive = item === link;

        item.classList.toggle('is-active', isActive);

        if (isActive) {
          item.setAttribute('aria-current', 'page');
        } else {
          item.removeAttribute('aria-current');
        }
      });
    };

    var activeLink = list.querySelector('.nav__link.is-active') || links[0];
    placeIndicator(activeLink, false);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (!hasInteracted) placeIndicator(currentLink, false);
      });
    }

    window.addEventListener('load', function () {
      if (!hasInteracted) placeIndicator(currentLink, false);
    });

    window.addEventListener('resize', function () {
      placeIndicator(currentLink, false);
    });

    links.forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (link.target && link.target !== '_self') return;

        var url = new URL(link.href, window.location.href);
        var isSamePage = url.pathname === window.location.pathname;

        event.preventDefault();

        hasInteracted = true;

        if (navTimer) {
          window.clearTimeout(navTimer);
          navTimer = null;
        }

        setActive(link);
        placeIndicator(link, true);

        if (isSamePage) {
          if (url.hash) {
            var target = document.getElementById(url.hash.slice(1));

            if (target) {
              target.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
              });
            }

            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, '', url.hash);
            }
          } else {
            window.scrollTo({
              top: 0,
              behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
          }

          return;
        }

        if (prefersReducedMotion) {
          window.location.href = link.href;
          return;
        }

        navTimer = window.setTimeout(function () {
          window.location.href = link.href;
        }, 400);
      });
    });
  });

  /* ---------- Request modal ---------- */
  var modalTriggers = document.querySelectorAll('[data-modal-open]');
  var modals = document.querySelectorAll('.modal');
  var activeModal = null;
  var lastFocused = null;
  var closeTimer = null;

  var focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  var pageRegions = document.querySelectorAll('main, header, footer, .mobile-nav, .skip-link');

  var setPageInert = function (isInert) {
    pageRegions.forEach(function (region) {
      if (isInert) {
        region.setAttribute('inert', '');
      } else {
        region.removeAttribute('inert');
      }
    });
  };

  var getFocusable = function (root) {
    return Array.prototype.filter.call(root.querySelectorAll(focusableSelector), function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement;
    });
  };

  var syncBodyLock = function () {
    var isMenuOpen = mobileNav && mobileNav.classList.contains('is-open');
    var isModalOpen = document.querySelector('.modal:not([hidden])');
    document.body.classList.toggle('is-locked', Boolean(isMenuOpen || isModalOpen));
  };

  var openModal = function (modal) {
    if (!modal) return;

    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    lastFocused = document.activeElement;
    activeModal = modal;
    modal.hidden = false;

    /* Force a reflow so the opening transition always starts from the closed state */
    void modal.offsetWidth;
    modal.classList.add('is-open');

    syncBodyLock();
    setPageInert(true);

    var focusables = getFocusable(modal);
    var target = modal.querySelector('[data-modal-autofocus]') || focusables[0] || modal;
    target.focus();
  };

  var closeModal = function (modal) {
    if (!modal) return;

    modal.classList.remove('is-open');

    if (activeModal === modal) activeModal = null;

    setPageInert(false);

    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
      lastFocused = null;
    }

    if (prefersReducedMotion) {
      modal.hidden = true;
      syncBodyLock();
      return;
    }

    closeTimer = window.setTimeout(function () {
      modal.hidden = true;
      closeTimer = null;
      syncBodyLock();
    }, 360);
  };

  modalTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function (event) {
      var modal = document.getElementById(trigger.getAttribute('data-modal-open'));
      if (!modal) return;

      event.preventDefault();
      openModal(modal);
    });
  });

  modals.forEach(function (modal) {
    modal.querySelectorAll('[data-modal-close]').forEach(function (button) {
      button.addEventListener('click', function () {
        closeModal(modal);
      });
    });

    var form = modal.querySelector('[data-modal-form]');

    if (!form) return;

    var status = form.querySelector('.modal__status');
    var nameField = form.querySelector('[name="name"]');
    var phoneField = form.querySelector('[name="phone"]');

    var setInvalid = function (field, invalid) {
      if (!field) return;

      if (invalid) {
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.removeAttribute('aria-invalid');
      }
    };

    var showStatus = function (text, isError) {
      if (!status) return;

      status.textContent = text;
      status.classList.toggle('is-error', Boolean(isError));
      status.classList.add('is-visible');
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = nameField ? nameField.value.trim() : '';
      var phone = phoneField ? phoneField.value.trim() : '';

      if (!name || !phone) {
        showStatus('Пожалуйста, укажите имя и телефон — мы перезвоним и ответим на вопросы.', true);

        setInvalid(nameField, !name);
        setInvalid(phoneField, !phone);

        if (!name && nameField) {
          nameField.focus();
        } else if (phoneField) {
          phoneField.focus();
        }

        return;
      }

      setInvalid(nameField, false);
      setInvalid(phoneField, false);

      showStatus('Спасибо! Заявка отправлена. Мы перезвоним вам в течение 10 минут.');
      form.reset();
    });

    form.addEventListener('input', function (event) {
      if (status) status.classList.remove('is-visible');

      if (event.target && event.target.removeAttribute) {
        event.target.removeAttribute('aria-invalid');
      }
    });
  });

  document.addEventListener('keydown', function (event) {
    if (!activeModal) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal(activeModal);
      return;
    }

    if (event.key !== 'Tab') return;

    var focusables = getFocusable(activeModal);

    if (!focusables.length) {
      event.preventDefault();
      return;
    }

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

  /* ---------- Back to top ---------- */
  var toTop = document.querySelector('.to-top');

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }
})();
