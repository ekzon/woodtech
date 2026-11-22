/* =========================================================
   Woodtech — project page script
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Project gallery ---------- */
  var mainImage = document.getElementById('project-image');
  var thumbs = document.querySelectorAll('.project-thumb');

  if (!mainImage || !thumbs.length) return;

  var setActive = function (active) {
    thumbs.forEach(function (thumb) {
      var isActive = thumb === active;
      thumb.classList.toggle('is-active', isActive);
      thumb.setAttribute('aria-pressed', String(isActive));
    });
  };

  var swapImage = function (thumb) {
    var src = thumb.getAttribute('data-full');
    if (!src || mainImage.getAttribute('src') === src) return;

    var next = new Image();

    next.onload = function () {
      mainImage.style.opacity = '0';

      window.setTimeout(function () {
        mainImage.removeAttribute('srcset');
        mainImage.removeAttribute('sizes');
        mainImage.src = src;
        mainImage.style.opacity = '1';
      }, 180);
    };

    next.src = src;
  };

  thumbs.forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      if (thumb.classList.contains('is-active')) return;

      setActive(thumb);
      swapImage(thumb);
    });
  });
})();
