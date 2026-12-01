/* =========================================================
   Woodtech — feedback form
   ========================================================= */
(function () {
  'use strict';

  var form = document.querySelector('[data-feedback-form]');

  if (!form) return;

  var status = form.querySelector('.feedback-form__status');
  var nameField = form.querySelector('#feedback-name');
  var phoneField = form.querySelector('#feedback-phone');
  var messageField = form.querySelector('#feedback-message');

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
    var message = messageField ? messageField.value.trim() : '';

    if (!name || !phone || !message) {
      showStatus('Пожалуйста, укажите имя, телефон и сообщение — мы свяжемся с вами и ответим.', true);

      setInvalid(nameField, !name);
      setInvalid(phoneField, !phone);
      setInvalid(messageField, !message);

      if (!name && nameField) {
        nameField.focus();
      } else if (!phone && phoneField) {
        phoneField.focus();
      } else if (messageField) {
        messageField.focus();
      }

      return;
    }

    setInvalid(nameField, false);
    setInvalid(phoneField, false);
    setInvalid(messageField, false);

    showStatus('Спасибо! Сообщение отправлено. Мы свяжемся с вами в ближайшее время.');
    form.reset();
  });

  form.addEventListener('input', function (event) {
    if (status) status.classList.remove('is-visible');

    if (event.target && event.target.removeAttribute) {
      event.target.removeAttribute('aria-invalid');
    }
  });
})();
