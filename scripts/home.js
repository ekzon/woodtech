/* =========================================================
   Woodtech — home page script
   ========================================================= */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Load more projects ---------- */
  var moreBtn = document.querySelector('[data-load-more]');
  var projectsList = document.querySelector('.projects__list');

  var extraProjects = [
    {
      img: 'public/images/project-4.jpg',
      alt: 'Загородный дом с террасой',
      address: 'Москва, Новая Рига',
      title: 'Загородный дом с террасой'
    },
    {
      img: 'public/images/project-5.jpg',
      alt: 'Кабинет с панорамным окном',
      address: 'Санкт-Петербург, Петроградская',
      title: 'Кабинет с панорамным окном'
    },
    {
      img: 'public/images/project-6.jpg',
      alt: 'Гостиная с арт-объектом из дерева',
      address: 'Москва, Хамовники',
      title: 'Гостиная с арт-объектом из дерева'
    }
  ];

  var cardHTML = function (item) {
    return '' +
      '<li class="project-card project-card--new">' +
        '<a class="project-card__media" href="project.html" aria-label="Открыть проект «' + item.title + '»">' +
          '<img src="' + item.img + '" alt="' + item.alt + '" width="360" height="200" loading="lazy">' +
          '<span class="project-card__corners" aria-hidden="true"></span>' +
        '</a>' +
        '<div class="project-card__body">' +
          '<p class="project-card__address">' +
            '<svg class="icon icon--pin"><use href="#i-pin"/></svg>' +
            item.address +
          '</p>' +
          '<div class="project-card__title-row">' +
            '<span class="project-card__dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
            '<h3 class="project-card__title"><a href="project.html">' + item.title + '</a></h3>' +
          '</div>' +
        '</div>' +
        '<span class="project-card__bar" aria-hidden="true"></span>' +
      '</li>';
  };

  if (moreBtn && projectsList) {
    moreBtn.addEventListener('click', function () {
      extraProjects.forEach(function (item) {
        projectsList.insertAdjacentHTML('beforeend', cardHTML(item));
      });

      moreBtn.outerHTML = '<a class="btn" href="projects.html">Все проекты</a>';
    });
  }

  /* ---------- Blog carousel ---------- */
  var blogSlider = document.querySelector('[data-blog-slider]');
  var blogList = document.getElementById('blog-list');

  if (blogSlider && blogList) {
    var dots = blogSlider.querySelectorAll('.blog__nav-item');
    var cards = blogList.querySelectorAll('.blog-card');
    var cardsPerPage = 3;
    var activePage = 0;

    var getStep = function () {
      if (!cards.length) return 0;

      var styles = window.getComputedStyle(blogList);
      var gap = parseFloat(styles.columnGap || styles.gap) || 0;

      return cards[0].getBoundingClientRect().width + gap;
    };

    var setActiveDot = function (page) {
      dots.forEach(function (dot, index) {
        var isActive = index === page;
        dot.classList.toggle('is-active', isActive);

        if (isActive) {
          dot.setAttribute('aria-current', 'page');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    };

    var goToPage = function (page) {
      var target = Math.max(0, Math.min(page, dots.length - 1));
      var cardIndex = Math.min(target * cardsPerPage, cards.length - 1);

      blogList.scrollTo({
        left: cardIndex * getStep(),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });

      activePage = target;
      setActiveDot(activePage);
    };

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        goToPage(index);
      });
    });

    var syncOnScroll = function () {
      var step = getStep();
      if (!step) return;

      var index = Math.round(blogList.scrollLeft / step);
      var page = Math.min(Math.floor(index / cardsPerPage), dots.length - 1);

      if (page !== activePage) {
        activePage = page;
        setActiveDot(activePage);
      }
    };

    var scrollTimer = null;
    blogList.addEventListener('scroll', function () {
      if (scrollTimer) window.clearTimeout(scrollTimer);

      scrollTimer = window.setTimeout(syncOnScroll, 90);
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (blogList.scrollLeft > 0) {
        goToPage(activePage);
      }
    });
  }
})();
