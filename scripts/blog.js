/* =========================================================
   Woodtech — blog page script
   ========================================================= */
(function () {
  'use strict';

  var grid = document.querySelector('[data-blog-grid]');
  var pagination = document.querySelector('[data-blog-pagination]');

  if (!grid || !pagination) return;

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pageButtons = Array.prototype.slice.call(pagination.querySelectorAll('[data-page]'));
  var prevBtn = pagination.querySelector('[data-page-prev]');
  var nextBtn = pagination.querySelector('[data-page-next]');

  var totalPages = pageButtons.length;
  var currentPage = 1;
  var firstPageHTML = grid.innerHTML;

  var pages = {
    2: [
      {
        date: '02 марта',
        img: 'public/images/blog-1.jpg',
        alt: 'Винтовая деревянная лестница с резными балясинами',
        title: 'Винтовая лестница из массива ясеня',
        text: 'Собрали лестницу с точёными балясинами и скрытым крепежом: рассказываем, как рассчитали каждый виток.'
      },
      {
        date: '18 февраля',
        img: 'public/images/blog-2.jpg',
        alt: 'Спальня с деревянными панелями в скандинавском стиле',
        title: 'Спальня в скандинавском стиле с деревянными панелями',
        text: 'Светлое дерево, мягкий текстиль и минимум деталей — проект для небольшой квартиры в центре города.'
      },
      {
        date: '05 февраля',
        img: 'public/images/blog-3.jpg',
        alt: 'Столешница из массива дерева крупным планом',
        title: 'Как выбрать породу дерева для столешницы',
        text: 'Дуб, ясень или орех: сравниваем твёрдость, рисунок и поведение массива на кухне.'
      },
      {
        date: '24 января',
        img: 'public/images/blog-4.jpg',
        alt: 'Дверь, скрытая за деревянными рейками',
        title: 'Скрытые двери под деревянными рейками',
        text: 'Рейки скрывают дверные полотна и выравнивают стену — показываем узел и объясняем, что важно учесть.'
      },
      {
        date: '12 января',
        img: 'public/images/blog-5.jpg',
        alt: 'Светильники и деревянная инсталляция в интерьере',
        title: 'Освещение в интерьере из дерева: тёплые сценарии',
        text: 'Как свет подчёркивает фактуру дерева и почему важно разделять верхний, средний и нижний уровни.'
      },
      {
        date: '28 декабря',
        img: 'public/images/blog-6.jpg',
        alt: 'Реечная перегородка между кухней и гостиной',
        title: 'Деревянная перегородка вместо стены',
        text: 'Лёгкая реечная перегородка зонирует кухню и гостиную, не перегружая пространство.'
      },
      {
        date: '15 декабря',
        img: 'public/images/blog-7.jpg',
        alt: 'Столярная мастерская и рабочий стол',
        title: 'Мастерская Woodtech: как рождается мебель',
        text: 'От эскиза и выбора доски до финишного масла — прошли весь путь вместе с нашими столярами.'
      },
      {
        date: '03 декабря',
        img: 'public/images/blog-8.jpg',
        alt: 'Деревянное панно в интерьере гостиной',
        title: 'Панно из дерева в интерьере гостиной',
        text: 'Собрали пять примеров, где деревянное панно становится главным акцентом комнаты.'
      },
      {
        date: '20 ноября',
        img: 'public/images/blog-9.jpg',
        alt: 'Гостиная с деревянными панелями и мягкой мебелью',
        title: 'Уход за деревянными поверхностями зимой',
        text: 'Сухой воздух и перепады влажности: что делать, чтобы массив не потрескался.'
      },
      {
        date: '08 ноября',
        img: 'public/images/blog-10.jpg',
        alt: 'Фасады загородного дома из дерева',
        title: 'Шпонированные фасады: плюсы и особенности',
        text: 'Когда шпон выгоднее массива и как подобрать текстуру под остальную мебель.'
      },
      {
        date: '26 октября',
        img: 'public/images/blog-11.jpg',
        alt: 'Деревянный потолок в современном интерьере',
        title: 'Деревянные потолки в современном доме',
        text: 'Разбираем виды подшивки, акустику и сочетание с балками и скрытой подсветкой.'
      },
      {
        date: '14 октября',
        img: 'public/images/blog-12.jpg',
        alt: 'Спальня с деревянной кроватью и тёплым светом',
        title: 'Интерьер кабинета с массивом дуба',
        text: 'Стол, стеллажи и панели из одного материала — проект кабинета для частного дома.'
      }
    ],
    3: [
      {
        date: '01 октября',
        img: 'public/images/blog-1.jpg',
        alt: 'Деревянная лестница в интерьере',
        title: 'Тёплый пол под деревянным покрытием',
        text: 'Какие породы и покрытия дружат с подогревом и как избежать деформации массива.'
      },
      {
        date: '19 сентября',
        img: 'public/images/blog-2.jpg',
        alt: 'Деревянная отделка в современном интерьере',
        title: 'Комбинируем дерево и металл в интерьере',
        text: 'Контраст тёплого массива и чёрной стали: приёмы, которые работают в любом стиле.'
      },
      {
        date: '06 сентября',
        img: 'public/images/blog-3.jpg',
        alt: 'Помещение с деревянной отделкой и панорамным окном',
        title: 'Деревянная лестница в частном доме: расчёт',
        text: 'Уклон, ширина проступи и высота ступени — базовые правила удобной лестницы.'
      },
      {
        date: '24 августа',
        img: 'public/images/blog-4.jpg',
        alt: 'Гостиная с деревянными рейками и рабочим местом',
        title: 'Фасады из термодерева: что важно знать',
        text: 'Термообработка делает дерево устойчивым к влаге — рассказываем, где это оправдано.'
      },
      {
        date: '11 августа',
        img: 'public/images/blog-5.jpg',
        alt: 'Скульптурная деревянная инсталляция',
        title: 'Минимализм с деревянными акцентами',
        text: 'Как добавить тепла строгому интерьеру, не нарушая чистоту линий.'
      },
      {
        date: '29 июля',
        img: 'public/images/blog-6.jpg',
        alt: 'Фрагмент деревянной мебели крупным планом',
        title: 'Столярная мастерская: этапы обработки массива',
        text: 'Сушка, калибровка, шлифовка и финиш — что происходит с доской до монтажа.'
      },
      {
        date: '16 июля',
        img: 'public/images/blog-7.jpg',
        alt: 'Гостиная с панорамным окном и деревянной мебелью',
        title: 'Деревянные рейки на потолке: эффект объёма',
        text: 'Рейки задают направление и скрывают инженерные сети — показываем три схемы.'
      },
      {
        date: '02 июля',
        img: 'public/images/blog-8.jpg',
        alt: 'Дом с панорамными окнами и деревянной отделкой',
        title: 'Мебель на заказ из массива: сроки и этапы',
        text: 'Что входит в проект, сколько занимает производство и как проходит монтаж.'
      },
      {
        date: '19 июня',
        img: 'public/images/blog-9.jpg',
        alt: 'Светлая гостиная с деревянными панелями',
        title: 'Светлые породы дерева в небольших комнатах',
        text: 'Берёза, клён и ясень визуально расширяют пространство — подтверждаем примерами.'
      },
      {
        date: '05 июня',
        img: 'public/images/blog-10.jpg',
        alt: 'Деревянный дом с панорамным остеклением',
        title: 'Текстура дерева как главный акцент',
        text: 'Когда декор не нужен: рисунок массива сам становится украшением интерьера.'
      },
      {
        date: '22 мая',
        img: 'public/images/blog-11.jpg',
        alt: 'Интерьер с деревянным объёмом и панорамным окном',
        title: 'Реставрация старинной деревянной мебели',
        text: 'Восстановили комод XIX века: разбираем этапы работ и неожиданные решения.'
      },
      {
        date: '09 мая',
        img: 'public/images/blog-12.jpg',
        alt: 'Спальня в древесных тонах',
        title: 'Загородный дом из дерева: планировка',
        text: 'Как расположить общие зоны, спальни и террасу на участке с уклоном.'
      }
    ]
  };

  var cardHTML = function (item) {
    return '' +
      '<li class="blog-card">' +
        '<a class="blog-card__media" href="blog-post.html" aria-label="' + item.title + '">' +
          '<img src="' + item.img + '" alt="' + item.alt + '" width="330" height="210" loading="lazy">' +
          '<span class="blog-card__date">' + item.date + '</span>' +
        '</a>' +
        '<div class="blog-card__body">' +
          '<h3 class="blog-card__title">' +
            '<span class="blog-card__bar" aria-hidden="true"></span>' +
            '<a href="blog-post.html">' + item.title + '</a>' +
          '</h3>' +
          '<p class="blog-card__text">' + item.text + '</p>' +
          '<a class="blog-card__link" href="blog-post.html">Читать полностью</a>' +
        '</div>' +
      '</li>';
  };

  var setPage = function (page) {
    if (page < 1 || page > totalPages || page === currentPage) return;

    currentPage = page;

    if (page === 1) {
      grid.innerHTML = firstPageHTML;
    } else {
      grid.innerHTML = pages[page].map(cardHTML).join('');
    }

    pageButtons.forEach(function (button) {
      var isActive = Number(button.getAttribute('data-page')) === page;

      button.classList.toggle('is-active', isActive);

      if (isActive) {
        button.setAttribute('aria-current', 'page');
      } else {
        button.removeAttribute('aria-current');
      }
    });

    prevBtn.disabled = page === 1;
    nextBtn.disabled = page === totalPages;

    grid.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
  };

  pageButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      setPage(Number(button.getAttribute('data-page')));
    });
  });

  prevBtn.addEventListener('click', function () {
    setPage(currentPage - 1);
  });

  nextBtn.addEventListener('click', function () {
    setPage(currentPage + 1);
  });

  prevBtn.disabled = true;
  nextBtn.disabled = currentPage === totalPages;
})();
