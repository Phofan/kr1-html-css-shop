const LAST_ORDER_STORAGE_KEY = 'shopproject-last-order';

function getErrorContainer(field) {
  const wrap = field.closest('.order-form__field');
  if (!wrap) return null;

  let errorEl = wrap.querySelector('.order-form__error');
  if (!errorEl) {
    errorEl = document.createElement('span');
    errorEl.className = 'order-form__error';
    errorEl.setAttribute('role', 'alert');
    errorEl.id = `${field.id || field.name}-error`;
    wrap.appendChild(errorEl);
  }
  return errorEl;
}

function validateOrderField(field) {
  const value = field.type === 'checkbox' ? field.checked : field.value.trim();

  if (field.name === 'name') {
    if (!value) return 'Укажите ваше имя.';
    if (value.length < 2) return 'Имя должно содержать минимум 2 символа.';
    if (/^\d+$/.test(value)) return 'Имя не может состоять только из цифр.';
    return '';
  }

  if (field.name === 'email') {
    if (!value) return 'Укажите e-mail для подтверждения заявки.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return 'Введите корректный e-mail, например example@mail.ru.';
    }
    return '';
  }

  if (field.name === 'phone') {
    if (!value) return 'Укажите номер телефона.';
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 11 || !/^[78]/.test(digits)) {
      return 'Введите российский номер из 11 цифр, например +7 (900) 000-00-00.';
    }
    return '';
  }

  if (field.name === 'topic' && field.required) {
    if (!value) return 'Выберите тему заявки.';
    return '';
  }

  if (field.name === 'agreement' && field.required) {
    if (!value) return 'Необходимо согласие на обработку данных.';
    return '';
  }

  return '';
}

function applyFieldValidationState(field, errorText) {
  const errorEl = getErrorContainer(field);

  if (errorText) {
    field.setAttribute('aria-invalid', 'true');
    if (errorEl) {
      errorEl.textContent = errorText;
      errorEl.hidden = false;
    }
    return false;
  }

  field.removeAttribute('aria-invalid');
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
  return true;
}

function initFormValidation() {
  const forms = document.querySelectorAll('.order-form');
  if (!forms.length) return;

  forms.forEach((form) => {
    const validatedFields = Array.from(
      form.querySelectorAll('input[name="name"], input[name="email"], input[name="phone"], select[name="topic"], input[name="agreement"]')
    );
    let submittedOnce = false;

    validatedFields.forEach((field) => {
      const eventName = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(eventName, () => {
        if (!submittedOnce) return;
        applyFieldValidationState(field, validateOrderField(field));
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submittedOnce = true;

      let firstInvalid = null;
      validatedFields.forEach((field) => {
        const ok = applyFieldValidationState(field, validateOrderField(field));
        if (!ok && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const clientName = form.querySelector('[name="name"]')?.value.trim() || 'Покупатель';
      const selectedTopic = form.querySelector('[name="topic"]');
      const topicText = selectedTopic?.options[selectedTopic.selectedIndex]?.text || 'Заказ товара';
      const hiddenProduct = form.querySelector('[name="selected-product"]')?.value.trim() || '';

      try {
        const orderRecord = {
          id: `TM-2026-${String(Math.floor(1100 + Math.random() * 8800))}`,
          date: new Date().toLocaleDateString('ru-RU'),
          name: clientName,
          topic: hiddenProduct || topicText,
          total: 'По заявке',
          status: 'В обработке',
          createdAt: new Date().toISOString(),
        };
        localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(orderRecord));
        const prev = JSON.parse(localStorage.getItem('techmirea-orders') || '[]');
        const next = Array.isArray(prev) ? [orderRecord, ...prev] : [orderRecord];
        localStorage.setItem('techmirea-orders', JSON.stringify(next.slice(0, 15)));
      } catch (_) {

      }

      const targetId = form.getAttribute('data-success-target') || 'success-message';
      const successBox = document.getElementById(targetId);

      if (successBox) {
        const subjectLabel = hiddenProduct ? `${topicText} (${hiddenProduct})` : topicText;
        successBox.textContent = `Заявка принята! ${clientName}, мы свяжемся с вами по теме «${subjectLabel}» в течение 15 минут.`;
        successBox.hidden = false;
      }

      if (typeof showToast === 'function') {
        showToast('Заявка успешно отправлена');
      }

      submittedOnce = false;
      form.reset();
      validatedFields.forEach((field) => applyFieldValidationState(field, ''));

      const parentDialog = form.closest('dialog');
      if (parentDialog && parentDialog.open) {
        parentDialog.close();
      }
    });
  });
}
