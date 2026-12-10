const CHAT_SESSION_KEY = 'techmirea-chat-history';

function buildHeaderFavoritesModal() {
  if (document.getElementById('favorites-dialog')) return;

  const dialog = document.createElement('dialog');
  dialog.id = 'favorites-dialog';
  dialog.className = 'order-dialog favorites-dialog';
  dialog.setAttribute('aria-labelledby', 'favorites-dialog-title');

  const header = document.createElement('div');
  header.className = 'favorites-dialog__header';

  const title = document.createElement('h2');
  title.id = 'favorites-dialog-title';
  title.className = 'order-dialog__title';
  title.textContent = 'Избранные товары';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'icon-btn';
  closeBtn.id = 'close-favorites-dialog';
  closeBtn.setAttribute('aria-label', 'Закрыть окно избранного');
  closeBtn.textContent = '×';

  header.append(title, closeBtn);

  const body = document.createElement('div');
  body.id = 'favorites-dialog-body';
  body.className = 'favorites-dialog__body';

  dialog.append(header, body);
  document.body.appendChild(dialog);

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function renderFavoritesModal() {
  const body = document.getElementById('favorites-dialog-body');
  if (!body || typeof products === 'undefined' || typeof readFavorites !== 'function') return;

  const favIds = readFavorites();
  const favItems = products.filter((item) => favIds.includes(item.id));
  body.replaceChildren();

  if (favItems.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'favorites-dialog__empty';
    empty.textContent = 'В избранном пока нет товаров. Нажмите на сердечко на любой карточке в каталоге.';
    const link = document.createElement('a');
    link.className = 'button button--primary';
    link.href = 'catalog.html';
    link.textContent = 'Перейти в каталог';
    body.append(empty, link);
    return;
  }

  favItems.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'favorites-row';

    const img = document.createElement('img');
    img.className = 'favorites-row__img';
    img.src = `images/${item.image}-360.webp`;
    img.alt = item.imageAlt;
    img.width = 56;
    img.height = 56;

    const info = document.createElement('div');
    info.className = 'favorites-row__info';

    const name = document.createElement('a');
    name.className = 'favorites-row__title';
    name.href = `product.html?id=${item.id}`;
    name.textContent = item.title;

    const price = document.createElement('p');
    price.className = 'favorites-row__price';
    price.textContent = formatPrice(calculateFinalPrice(item.price, item.discountPercent));

    info.append(name, price);

    const actions = document.createElement('div');
    actions.className = 'favorites-row__actions';

    if (item.isAvailable) {
      const cartBtn = document.createElement('button');
      cartBtn.type = 'button';
      cartBtn.className = 'button button--primary favorites-row__btn';
      cartBtn.setAttribute('data-add-cart', String(item.id));
      cartBtn.textContent = 'В корзину';
      actions.appendChild(cartBtn);
    }

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'button button--secondary favorites-row__btn';
    delBtn.textContent = 'Убрать';
    delBtn.addEventListener('click', () => {
      if (typeof toggleFavorite === 'function') {
        toggleFavorite(item.id);
      }
      renderFavoritesModal();
    });

    actions.appendChild(delBtn);
    row.append(img, info, actions);
    body.appendChild(row);
  });
}

function initHeaderFavoritesDrawer() {
  const trigger = document.getElementById('header-fav-btn');
  if (!trigger) return;

  buildHeaderFavoritesModal();
  const dialog = document.getElementById('favorites-dialog');

  trigger.addEventListener('click', () => {
    renderFavoritesModal();
    dialog?.showModal();
  });

  document.addEventListener('favorites:changed', () => {
    if (dialog?.open) {
      renderFavoritesModal();
    }
  });
}

function readChatHistory() {
  try {
    const raw = sessionStorage.getItem(CHAT_SESSION_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (_) {}
  return [
    {
      sender: 'bot',
      text: 'Здравствуйте! Я консультант techmirea. Подсказать по доставке, гарантии, скидкам или наличию техники?',
    },
  ];
}

function saveChatHistory(messages) {
  try {
    sessionStorage.setItem(CHAT_SESSION_KEY, JSON.stringify(messages.slice(-20)));
  } catch (_) {}
}

function getConsultantReply(question) {
  const q = question.toLowerCase();
  if (q.includes('достав') || q.includes('оплат')) {
    return 'Курьерская доставка по Москве — 500 руб. (бесплатно при заказе от 70 000 руб.). Самовывоз с пр-та Вернадского, 78 — бесплатно в день заказа.';
  }
  if (q.includes('гарант') || q.includes('сервис') || q.includes('возврат')) {
    return 'На всю технику действует официальная гарантия от 12 до 24 месяцев и проверка товара перед оплатой.';
  }
  if (q.includes('скидк') || q.includes('акц') || q.includes('дешев')) {
    return 'Сейчас действуют скидки до 15%: на Ультрабук AirBook 14 (−10%), наушники Pulse ANC (−15%) и 4K мониторы Vision (−12%).';
  }
  if (q.includes('адрес') || q.includes('добрат') || q.includes('где') || q.includes('метро')) {
    return 'Наш шоурум: г. Москва, пр-т Вернадского, д. 78 (5 минут пешком от м. Юго-Западная). Работаем ежедневно 09:00–21:00.';
  }
  if (q.includes('телефон') || q.includes('позвон') || q.includes('связ')) {
    return 'Позвоните нам по номеру +7 (495) 640-78-24 или напишите на support@techmirea.ru — отвечаем за 15 минут.';
  }
  if (q.includes('ноут') || q.includes('airbook') || q.includes('наличи')) {
    return 'Ультрабук AirBook 14 (64 900 руб., со скидкой 58 410 руб.) и ещё 13 позиций каталога в наличии сегодня!';
  }
  return 'Спасибо за вопрос! Передал обращение менеджеру — вы также можете оставить заявку на странице «Оформить заявку» или позвонить: +7 (495) 640-78-24.';
}

function initChatWidget() {
  if (document.getElementById('chat-widget')) return;

  const root = document.createElement('aside');
  root.id = 'chat-widget';
  root.className = 'chat-widget';
  root.setAttribute('aria-label', 'Онлайн-чат с консультантом');

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.id = 'chat-toggle-btn';
  toggleBtn.className = 'chat-toggle';
  toggleBtn.setAttribute('aria-expanded', 'false');
  toggleBtn.setAttribute('aria-controls', 'chat-panel');
  toggleBtn.setAttribute('aria-label', 'Открыть чат с консультантом');

  const iconSpan = document.createElement('span');
  iconSpan.className = 'chat-toggle__dot';
  iconSpan.setAttribute('aria-hidden', 'true');

  const labelSpan = document.createElement('span');
  labelSpan.textContent = 'Чат';

  toggleBtn.append(iconSpan, labelSpan);

  const panel = document.createElement('section');
  panel.id = 'chat-panel';
  panel.className = 'chat-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Окно чата с консультантом');

  const panelHead = document.createElement('div');
  panelHead.className = 'chat-panel__header';

  const headInfo = document.createElement('div');
  const headTitle = document.createElement('p');
  headTitle.className = 'chat-panel__title';
  headTitle.textContent = 'Консультант techmirea';
  const headSub = document.createElement('p');
  headSub.className = 'chat-panel__status';
  headSub.textContent = 'Онлайн · отвечает сразу';
  headInfo.append(headTitle, headSub);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'chat-panel__close';
  closeBtn.setAttribute('aria-label', 'Свернуть чат');
  closeBtn.textContent = '×';

  panelHead.append(headInfo, closeBtn);

  const messagesEl = document.createElement('div');
  messagesEl.className = 'chat-panel__messages';
  messagesEl.setAttribute('aria-live', 'polite');

  const quickWrap = document.createElement('div');
  quickWrap.className = 'chat-panel__quick';
  ['Доставка и оплата', 'Гарантия', 'Скидки', 'Как добраться'].forEach((topic) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chat-chip';
    chip.textContent = topic;
    chip.addEventListener('click', () => handleSend(topic));
    quickWrap.appendChild(chip);
  });

  const form = document.createElement('form');
  form.className = 'chat-panel__form';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'chat-panel__input';
  input.placeholder = 'Задайте вопрос...';
  input.setAttribute('aria-label', 'Сообщение консультанту');

  const sendBtn = document.createElement('button');
  sendBtn.type = 'submit';
  sendBtn.className = 'button button--primary chat-panel__send';
  sendBtn.textContent = 'Отправить';

  form.append(input, sendBtn);
  panel.append(panelHead, messagesEl, quickWrap, form);
  root.append(panel, toggleBtn);
  document.body.appendChild(root);

  let history = readChatHistory();

  function renderMessages() {
    messagesEl.replaceChildren();
    history.forEach((msg) => {
      const bubble = document.createElement('p');
      bubble.className = `chat-msg chat-msg--${msg.sender}`;
      bubble.textContent = msg.text;
      messagesEl.appendChild(bubble);
    });
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function handleSend(rawText) {
    const text = rawText.trim();
    if (!text) return;

    history.push({ sender: 'user', text });
    saveChatHistory(history);
    renderMessages();
    input.value = '';

    window.setTimeout(() => {
      history.push({ sender: 'bot', text: getConsultantReply(text) });
      saveChatHistory(history);
      renderMessages();
    }, 320);
  }

  function setChatOpen(open) {
    panel.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      renderMessages();
      input.focus();
    }
  }

  toggleBtn.addEventListener('click', () => setChatOpen(panel.hidden));
  closeBtn.addEventListener('click', () => setChatOpen(false));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    handleSend(input.value);
  });

  renderMessages();
}

const COMPARE_STORAGE_KEY = 'techmirea-compare';
const REVIEWS_STORAGE_KEY = 'techmirea-reviews';
const COMPARE_LIMIT = 4;

function readCompareList() {
  try {
    const raw = localStorage.getItem(COMPARE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch (_) {
    return [];
  }
}

function saveCompareList(ids) {
  try {
    localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(ids.slice(0, COMPARE_LIMIT)));
  } catch (_) {}
}

function isInCompare(productId) {
  return readCompareList().includes(Number(productId));
}

function syncCompareButtons() {
  const list = readCompareList();
  document.querySelectorAll('[data-compare-id]').forEach((btn) => {
    const id = Number(btn.getAttribute('data-compare-id'));
    const active = list.includes(id);
    btn.setAttribute('aria-pressed', String(active));
    if (btn.classList.contains('compare-btn')) {
      btn.classList.toggle('compare-btn--active', active);
      btn.textContent = active ? '✓' : '⇄';
      btn.setAttribute('title', active ? 'Убрать из сравнения' : 'Сравнить');
    } else {
      btn.classList.toggle('button--primary', active);
      btn.classList.toggle('button--secondary', !active);
      btn.textContent = active ? 'В сравнении ✓' : 'В сравнение';
    }
  });

  const badge = document.getElementById('header-compare-count');
  if (badge) {
    badge.textContent = String(list.length);
    badge.classList.toggle('icon-badge--active', list.length > 0);
  }
}

function toggleCompare(productId) {
  const id = Number(productId);
  const list = readCompareList();
  const exists = list.includes(id);

  if (!exists && list.length >= COMPARE_LIMIT) {
    if (typeof showToast === 'function') {
      showToast(`Можно сравнивать не более ${COMPARE_LIMIT} товаров одновременно`);
    }
    return;
  }

  const next = exists ? list.filter((item) => item !== id) : [...list, id];
  saveCompareList(next);
  syncCompareButtons();
  document.dispatchEvent(new CustomEvent('compare:changed'));

  if (typeof showToast === 'function') {
    const found = typeof products !== 'undefined' ? products.find((p) => p.id === id) : null;
    const label = found ? `«${found.title}»` : 'Товар';
    showToast(exists ? `${label} убран из сравнения` : `${label} добавлен к сравнению`);
  }
}

function buildCompareModal() {
  if (document.getElementById('compare-dialog')) return;

  const dialog = document.createElement('dialog');
  dialog.id = 'compare-dialog';
  dialog.className = 'order-dialog compare-dialog';
  dialog.setAttribute('aria-labelledby', 'compare-dialog-title');

  const header = document.createElement('div');
  header.className = 'favorites-dialog__header';

  const title = document.createElement('h2');
  title.id = 'compare-dialog-title';
  title.className = 'order-dialog__title';
  title.textContent = 'Сравнение товаров';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'icon-btn';
  closeBtn.id = 'close-compare-dialog';
  closeBtn.setAttribute('aria-label', 'Закрыть окно сравнения');
  closeBtn.textContent = '×';

  header.append(title, closeBtn);

  const controls = document.createElement('div');
  controls.id = 'compare-dialog-controls';
  controls.className = 'compare-controls';

  const diffLabel = document.createElement('label');
  diffLabel.className = 'compare-diff-toggle';
  const diffCheck = document.createElement('input');
  diffCheck.type = 'checkbox';
  diffCheck.id = 'compare-only-diffs';
  const diffText = document.createElement('span');
  diffText.textContent = 'Показать только различия';
  diffLabel.append(diffCheck, diffText);

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.id = 'compare-clear-btn';
  clearBtn.className = 'button button--secondary compare-clear-btn';
  clearBtn.textContent = 'Очистить список';

  controls.append(diffLabel, clearBtn);

  const body = document.createElement('div');
  body.id = 'compare-dialog-body';
  body.className = 'compare-dialog__body';

  dialog.append(header, controls, body);
  document.body.appendChild(dialog);

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  diffCheck.addEventListener('change', () => renderCompareModal(diffCheck.checked));
  clearBtn.addEventListener('click', () => {
    saveCompareList([]);
    syncCompareButtons();
    renderCompareModal(false);
    if (typeof showToast === 'function') showToast('Список сравнения очищен');
  });
}

function renderCompareModal(onlyDiffs = false) {
  const body = document.getElementById('compare-dialog-body');
  const controls = document.getElementById('compare-dialog-controls');
  const diffCheck = document.getElementById('compare-only-diffs');
  if (!body || typeof products === 'undefined') return;

  const ids = readCompareList();
  const items = ids
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  body.replaceChildren();
  if (controls) controls.hidden = items.length === 0;
  if (diffCheck && items.length === 0) diffCheck.checked = false;

  if (items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'favorites-dialog__empty';
    empty.textContent = 'Добавьте от 2 до 4 товаров кнопкой «⇄» на карточках в каталоге, чтобы сравнить цены, скидки, рейтинг и характеристики.';

    const btnRow = document.createElement('div');
    btnRow.className = 'compare-empty-actions';

    const demoBtn = document.createElement('button');
    demoBtn.type = 'button';
    demoBtn.id = 'compare-demo-btn';
    demoBtn.className = 'button button--primary';
    demoBtn.textContent = 'Сравнить 3 популярных товара';
    demoBtn.addEventListener('click', () => {
      saveCompareList([1, 2, 7]);
      syncCompareButtons();
      renderCompareModal(false);
    });

    const catLink = document.createElement('a');
    catLink.className = 'button button--secondary';
    catLink.href = 'catalog.html';
    catLink.textContent = 'Перейти в каталог';

    btnRow.append(demoBtn, catLink);
    body.append(empty, btnRow);
    return;
  }

  const finalPrices = items.map((item) => calculateFinalPrice(item.price, item.discountPercent));
  const minFinalPrice = Math.min(...finalPrices);
  const maxRating = Math.max(...items.map((item) => item.rating));

  const wrap = document.createElement('div');
  wrap.className = 'table-wrapper';

  const table = document.createElement('table');
  table.className = 'product-table compare-table';

  const caption = document.createElement('caption');
  caption.className = 'sr-only';
  caption.textContent = 'Таблица сравнения выбранных товаров';
  table.appendChild(caption);

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  const cornerTh = document.createElement('th');
  cornerTh.scope = 'col';
  cornerTh.textContent = 'Характеристика';
  headRow.appendChild(cornerTh);

  items.forEach((item) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.className = 'compare-table__head-cell';

    const cardHead = document.createElement('div');
    cardHead.className = 'compare-col-head';

    const img = document.createElement('img');
    img.className = 'compare-col-head__img';
    img.src = `images/${item.image}-360.webp`;
    img.alt = item.imageAlt;
    img.width = 64;
    img.height = 64;

    const link = document.createElement('a');
    link.className = 'compare-col-head__title';
    link.href = `product.html?id=${item.id}`;
    link.textContent = item.title;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'compare-col-head__remove';
    removeBtn.textContent = 'Убрать';
    removeBtn.addEventListener('click', () => {
      toggleCompare(item.id);
      renderCompareModal(Boolean(diffCheck?.checked));
    });

    cardHead.append(img, link, removeBtn);
    th.appendChild(cardHead);
    headRow.appendChild(th);
  });

  thead.appendChild(headRow);
  table.appendChild(thead);

  const rowsSpec = [
    {
      label: 'Категория',
      values: items.map((item) => ({ text: item.categoryLabel })),
    },
    {
      label: 'Цена без скидки',
      values: items.map((item) => ({ text: formatPrice(item.price) })),
    },
    {
      label: 'Скидка',
      values: items.map((item) => ({
        text: item.discountPercent > 0 ? `−${item.discountPercent}% (${formatPrice(calculateDiscount(item.price, item.discountPercent))})` : 'Нет',
      })),
    },
    {
      label: 'Итоговая цена',
      values: items.map((item, idx) => ({
        text: formatPrice(finalPrices[idx]),
        best: items.length > 1 && finalPrices[idx] === minFinalPrice,
        badge: 'Лучшая цена',
      })),
    },
    {
      label: 'Рейтинг',
      values: items.map((item) => ({
        text: `★ ${item.rating.toFixed(1)}`,
        best: items.length > 1 && item.rating === maxRating,
        badge: 'Лидер',
      })),
    },
    {
      label: 'Наличие',
      values: items.map((item) => ({ text: getProductStatus(item) })),
    },
    {
      label: 'Описание',
      values: items.map((item) => ({ text: item.description })),
    },
  ];

  const tbody = document.createElement('tbody');
  let renderedRows = 0;

  rowsSpec.forEach((rowDef) => {
    const uniqueVals = new Set(rowDef.values.map((v) => v.text));
    if (onlyDiffs && items.length > 1 && uniqueVals.size <= 1) return;

    const tr = document.createElement('tr');
    const rowTh = document.createElement('th');
    rowTh.scope = 'row';
    rowTh.textContent = rowDef.label;
    tr.appendChild(rowTh);

    rowDef.values.forEach((cell) => {
      const td = document.createElement('td');
      if (cell.best) td.className = 'compare-table__best';
      const valSpan = document.createElement('span');
      valSpan.textContent = cell.text;
      td.appendChild(valSpan);
      if (cell.best && cell.badge) {
        const tag = document.createElement('span');
        tag.className = 'compare-best-tag';
        tag.textContent = cell.badge;
        td.appendChild(tag);
      }
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
    renderedRows++;
  });

  if (renderedRows === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = items.length + 1;
    td.textContent = 'Все характеристики выбранных товаров совпадают.';
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  const actionTr = document.createElement('tr');
  const actionTh = document.createElement('th');
  actionTh.scope = 'row';
  actionTh.textContent = 'Покупка';
  actionTr.appendChild(actionTh);

  items.forEach((item) => {
    const td = document.createElement('td');
    if (item.isAvailable) {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'button button--primary favorites-row__btn';
      addBtn.setAttribute('data-add-cart', String(item.id));
      addBtn.textContent = 'В корзину';
      td.appendChild(addBtn);
    } else {
      const outSpan = document.createElement('span');
      outSpan.textContent = 'Нет в наличии';
      td.appendChild(outSpan);
    }
    actionTr.appendChild(td);
  });

  tbody.appendChild(actionTr);
  table.appendChild(tbody);
  wrap.appendChild(table);
  body.appendChild(wrap);
}

function initCompareWidget() {
  buildCompareModal();
  syncCompareButtons();

  const headerBtn = document.getElementById('header-compare-btn');
  const dialog = document.getElementById('compare-dialog');
  const diffCheck = document.getElementById('compare-only-diffs');

  headerBtn?.addEventListener('click', () => {
    renderCompareModal(Boolean(diffCheck?.checked));
    dialog?.showModal();
  });

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-compare-id]');
    if (!btn) return;
    toggleCompare(btn.getAttribute('data-compare-id'));
  });

  document.addEventListener('compare:changed', () => {
    if (dialog?.open) {
      renderCompareModal(Boolean(diffCheck?.checked));
    }
  });
}

function readStoredReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}

function saveStoredReviews(store) {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(store));
  } catch (_) {}
}

function buildReviewCardElement(review) {
  const article = document.createElement('article');
  article.className = 'review-card review-card--user';

  const header = document.createElement('div');
  header.className = 'review-card__header';

  const author = document.createElement('h3');
  author.className = 'review-card__author';
  author.textContent = review.author;

  const ratingSpan = document.createElement('span');
  ratingSpan.className = 'review-card__rating';
  ratingSpan.setAttribute('aria-label', `Оценка ${review.rating} из 5`);
  ratingSpan.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);

  header.append(author, ratingSpan);
  article.appendChild(header);

  if (review.pros) {
    const prosP = document.createElement('p');
    prosP.className = 'review-card__meta';
    const strong = document.createElement('strong');
    strong.textContent = 'Достоинства: ';
    prosP.append(strong, document.createTextNode(review.pros));
    article.appendChild(prosP);
  }

  if (review.cons) {
    const consP = document.createElement('p');
    consP.className = 'review-card__meta';
    const strong = document.createElement('strong');
    strong.textContent = 'Недостатки: ';
    consP.append(strong, document.createTextNode(review.cons));
    article.appendChild(consP);
  }

  const textP = document.createElement('p');
  textP.className = 'review-card__text';
  textP.textContent = review.text;
  article.appendChild(textP);

  const timeEl = document.createElement('time');
  timeEl.className = 'review-card__date';
  timeEl.setAttribute('datetime', review.isoDate);
  timeEl.textContent = review.dateLabel;
  article.appendChild(timeEl);

  return article;
}

function initReviewWizards() {
  const wizards = document.querySelectorAll('[data-review-wizard]');
  if (wizards.length === 0) return;

  const ratingLabels = {
    1: '1 — Ужасно',
    2: '2 — Плохо',
    3: '3 — Нормально',
    4: '4 — Хорошо',
    5: '5 — Отлично',
  };

  function getReviewScopeKey(baseScope) {
    if (baseScope !== 'product') return baseScope;
    const params = new URLSearchParams(window.location.search);
    const pid = params.get('id') || '1';
    return `product-${pid}`;
  }

  function updateSummary(baseScope, listEl) {
    const summaryEl = document.querySelector(`[data-review-summary="${baseScope}"]`);
    if (!summaryEl || !listEl) return;
    const cards = Array.from(listEl.querySelectorAll('.review-card'));
    let sum = 0;
    cards.forEach((card) => {
      const rateText = card.querySelector('.review-card__rating')?.textContent || '';
      const filled = (rateText.match(/★/g) || []).length;
      sum += filled || 5;
    });
    const avg = cards.length ? (sum / cards.length).toFixed(1) : '5.0';
    const count = cards.length;
    const word = count === 1 ? 'отзыв' : count >= 2 && count <= 4 ? 'отзыва' : 'отзывов';
    summaryEl.textContent = `Средняя оценка: ${avg} ★ · ${count} ${word}`;
  }

  wizards.forEach((wizardEl) => {
    const baseScope = wizardEl.getAttribute('data-review-wizard');
    const scopeKey = getReviewScopeKey(baseScope);
    const listEl = document.querySelector(`[data-reviews-list="${baseScope}"]`);
    const openBtn = document.querySelector(`[data-open-review-wizard="${baseScope}"]`);
    if (!listEl) return;

    const stored = readStoredReviews();
    const savedList = Array.isArray(stored[scopeKey]) ? stored[scopeKey] : [];
    savedList.slice().reverse().forEach((item) => {
      listEl.prepend(buildReviewCardElement(item));
    });
    updateSummary(baseScope, listEl);

    let selectedRating = 5;

    const form = document.createElement('form');
    form.className = 'review-wizard__form';
    form.noValidate = true;

    const title = document.createElement('h3');
    title.className = 'review-wizard__title';
    title.textContent = 'Мастер отзывов — шаг 1: поставьте оценку';

    const starsRow = document.createElement('div');
    starsRow.className = 'review-stars';
    starsRow.setAttribute('role', 'group');
    starsRow.setAttribute('aria-label', 'Выбор оценки от 1 до 5');

    const starStatus = document.createElement('span');
    starStatus.className = 'review-stars__label';
    starStatus.textContent = ratingLabels[selectedRating];

    const starBtns = [];
    for (let i = 1; i <= 5; i++) {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'review-star-btn review-star-btn--active';
      sBtn.setAttribute('aria-label', `Оценка ${i} из 5`);
      sBtn.setAttribute('aria-pressed', String(i === selectedRating));
      sBtn.textContent = '★';
      sBtn.addEventListener('click', () => {
        selectedRating = i;
        starBtns.forEach((b, idx) => {
          b.classList.toggle('review-star-btn--active', idx < selectedRating);
          b.setAttribute('aria-pressed', String(idx + 1 === selectedRating));
        });
        starStatus.textContent = ratingLabels[selectedRating];
      });
      starBtns.push(sBtn);
      starsRow.appendChild(sBtn);
    }
    starsRow.appendChild(starStatus);

    const fieldsGrid = document.createElement('div');
    fieldsGrid.className = 'order-form__grid';

    function makeField(idSuffix, labelText, placeholder, isTextarea, required) {
      const wrap = document.createElement('div');
      wrap.className = isTextarea ? 'order-form__field order-form__field--wide' : 'order-form__field';
      const label = document.createElement('label');
      const inputId = `rw-${baseScope}-${idSuffix}`;
      label.className = 'order-form__label';
      label.setAttribute('for', inputId);
      label.textContent = labelText;

      const control = document.createElement(isTextarea ? 'textarea' : 'input');
      control.id = inputId;
      control.className = isTextarea ? 'order-form__textarea' : 'order-form__input';
      if (!isTextarea) control.type = 'text';
      if (isTextarea) control.rows = 3;
      control.placeholder = placeholder;
      if (required) control.required = true;

      wrap.append(label, control);
      return { wrap, control };
    }

    const authorField = makeField('author', 'Ваше имя *', 'Например, Максим', false, true);
    const prosField = makeField('pros', 'Достоинства', 'Быстрая доставка, экран, сборка...', false, false);
    const consField = makeField('cons', 'Недостатки', 'Если есть замечания', false, false);
    const textField = makeField('text', 'Комментарий *', 'Поделитесь впечатлением о покупке', true, true);

    fieldsGrid.append(authorField.wrap, prosField.wrap, consField.wrap, textField.wrap);

    const errP = document.createElement('p');
    errP.className = 'form-error-text';
    errP.hidden = true;

    const actions = document.createElement('div');
    actions.className = 'order-form__actions';

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'button button--primary';
    submitBtn.textContent = 'Опубликовать отзыв';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'button button--secondary';
    cancelBtn.textContent = 'Отмена';
    cancelBtn.addEventListener('click', () => {
      wizardEl.hidden = true;
    });

    actions.append(submitBtn, cancelBtn);
    form.append(title, starsRow, fieldsGrid, errP, actions);
    wizardEl.replaceChildren(form);

    openBtn?.addEventListener('click', () => {
      wizardEl.hidden = !wizardEl.hidden;
      if (!wizardEl.hidden) {
        authorField.control.focus();
      }
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const author = authorField.control.value.trim();
      const text = textField.control.value.trim();
      const pros = prosField.control.value.trim();
      const cons = consField.control.value.trim();

      if (author.length < 2 || text.length < 5) {
        errP.textContent = 'Укажите имя (от 2 символов) и комментарий (от 5 символов).';
        errP.hidden = false;
        return;
      }

      errP.hidden = true;
      const now = new Date();
      const review = {
        author,
        rating: selectedRating,
        pros,
        cons,
        text,
        isoDate: now.toISOString().slice(0, 10),
        dateLabel: now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
      };

      const nextStore = readStoredReviews();
      const arr = Array.isArray(nextStore[scopeKey]) ? nextStore[scopeKey] : [];
      arr.unshift(review);
      nextStore[scopeKey] = arr.slice(0, 20);
      saveStoredReviews(nextStore);

      listEl.prepend(buildReviewCardElement(review));
      updateSummary(baseScope, listEl);

      form.reset();
      selectedRating = 5;
      starBtns.forEach((b, idx) => {
        b.classList.add('review-star-btn--active');
        b.setAttribute('aria-pressed', String(idx === 4));
      });
      starStatus.textContent = ratingLabels[5];
      wizardEl.hidden = true;

      if (typeof showToast === 'function') {
        showToast('Спасибо! Ваш отзыв опубликован');
      }
    });
  });
}
