import React, { useState, useEffect, useMemo, useRef } from 'react';

const COMPARE_STORAGE_KEY = 'techmirea-compare';
const COMPARE_LIMIT = 4;

export function readCompareList() {
  try {
    const raw = localStorage.getItem(COMPARE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch (_) {
    return [];
  }
}

export function saveCompareList(ids) {
  try {
    localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(ids.slice(0, COMPARE_LIMIT)));
  } catch (_) {}
}

export function syncCompareButtons(list = readCompareList()) {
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

function getAllProducts() {
  return typeof products !== 'undefined' && Array.isArray(products) ? products : [];
}

function getFinalPrice(item) {
  if (typeof window.calculateFinalPrice === 'function') {
    return window.calculateFinalPrice(item.price, item.discountPercent);
  }
  return item.price;
}

function getDiscountValue(item) {
  if (typeof window.calculateDiscount === 'function') {
    return window.calculateDiscount(item.price, item.discountPercent);
  }
  return (item.price * item.discountPercent) / 100;
}

function formatRub(value) {
  if (typeof window.formatPrice === 'function') {
    return window.formatPrice(value);
  }
  return `${value.toLocaleString('ru-RU')} руб.`;
}

function getStatus(item) {
  if (typeof window.getProductStatus === 'function') {
    return window.getProductStatus(item);
  }
  return item.isAvailable ? 'В наличии' : 'Нет в наличии';
}

export default function CompareModal() {
  const [compareIds, setCompareIds] = useState(readCompareList);
  const [onlyDiffs, setOnlyDiffs] = useState(false);
  const dialogRef = useRef(null);

  const items = useMemo(() => {
    const catalog = getAllProducts();
    return compareIds
      .map((id) => catalog.find((p) => p.id === id))
      .filter(Boolean);
  }, [compareIds]);

  const metrics = useMemo(() => {
    const finalPrices = items.map((item) => getFinalPrice(item));
    const minFinalPrice = finalPrices.length ? Math.min(...finalPrices) : 0;
    const maxRating = items.length ? Math.max(...items.map((item) => item.rating)) : 0;
    return { finalPrices, minFinalPrice, maxRating };
  }, [items]);

  const rows = useMemo(() => {
    const spec = [
      {
        label: 'Категория',
        values: items.map((item) => ({ text: item.categoryLabel })),
      },
      {
        label: 'Цена без скидки',
        values: items.map((item) => ({ text: formatRub(item.price) })),
      },
      {
        label: 'Скидка',
        values: items.map((item) => ({
          text:
            item.discountPercent > 0
              ? `−${item.discountPercent}% (${formatRub(getDiscountValue(item))})`
              : 'Нет',
        })),
      },
      {
        label: 'Итоговая цена',
        values: items.map((item, idx) => ({
          text: formatRub(metrics.finalPrices[idx]),
          best: items.length > 1 && metrics.finalPrices[idx] === metrics.minFinalPrice,
          badge: 'Лучшая цена',
        })),
      },
      {
        label: 'Рейтинг',
        values: items.map((item) => ({
          text: `★ ${item.rating.toFixed(1)}`,
          best: items.length > 1 && item.rating === metrics.maxRating,
          badge: 'Лидер',
        })),
      },
      {
        label: 'Наличие',
        values: items.map((item) => ({ text: getStatus(item) })),
      },
      {
        label: 'Описание',
        values: items.map((item) => ({ text: item.description })),
      },
    ];

    if (!onlyDiffs || items.length <= 1) return spec;
    return spec.filter((row) => new Set(row.values.map((v) => v.text)).size > 1);
  }, [items, metrics, onlyDiffs]);

  useEffect(() => {
    syncCompareButtons(compareIds);
  }, [compareIds]);

  useEffect(() => {
    function toggleItem(productId) {
      const id = Number(productId);
      const current = readCompareList();
      const exists = current.includes(id);

      if (!exists && current.length >= COMPARE_LIMIT) {
        if (typeof window.showToast === 'function') {
          window.showToast(`Можно сравнивать не более ${COMPARE_LIMIT} товаров одновременно`);
        }
        return;
      }

      const next = exists ? current.filter((x) => x !== id) : [...current, id];
      saveCompareList(next);
      syncCompareButtons(next);
      setCompareIds(next);
      document.dispatchEvent(new CustomEvent('compare:changed'));

      if (typeof window.showToast === 'function') {
        const found = getAllProducts().find((p) => p.id === id);
        const label = found ? `«${found.title}»` : 'Товар';
        window.showToast(exists ? `${label} убран из сравнения` : `${label} добавлен к сравнению`);
      }
    }

    window.isInCompare = (id) => readCompareList().includes(Number(id));
    window.toggleCompare = toggleItem;

    const handleDocClick = (event) => {
      const btn = event.target.closest('[data-compare-id]');
      if (!btn) return;
      toggleItem(btn.getAttribute('data-compare-id'));
    };

    const openModal = () => {
      setCompareIds(readCompareList());
      dialogRef.current?.showModal();
    };

    const syncFromEvent = () => setCompareIds(readCompareList());

    const headerBtn = document.getElementById('header-compare-btn');
    headerBtn?.addEventListener('click', openModal);
    document.addEventListener('click', handleDocClick);
    document.addEventListener('compare:changed', syncFromEvent);

    return () => {
      headerBtn?.removeEventListener('click', openModal);
      document.removeEventListener('click', handleDocClick);
      document.removeEventListener('compare:changed', syncFromEvent);
    };
  }, []);

  function handleClear() {
    saveCompareList([]);
    setCompareIds([]);
    setOnlyDiffs(false);
    document.dispatchEvent(new CustomEvent('compare:changed'));
    if (typeof window.showToast === 'function') {
      window.showToast('Список сравнения очищен');
    }
  }

  function handleLoadDemo() {
    const demo = [1, 2, 7];
    saveCompareList(demo);
    setCompareIds(demo);
    setOnlyDiffs(false);
    document.dispatchEvent(new CustomEvent('compare:changed'));
  }

  function handleRemove(id) {
    if (typeof window.toggleCompare === 'function') {
      window.toggleCompare(id);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id="compare-dialog"
      className="order-dialog compare-dialog"
      aria-labelledby="compare-dialog-title"
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <div className="favorites-dialog__header">
        <h2 id="compare-dialog-title" className="order-dialog__title">
          Сравнение товаров
        </h2>
        <button
          type="button"
          id="close-compare-dialog"
          className="icon-btn"
          aria-label="Закрыть окно сравнения"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
      </div>

      {items.length > 0 && (
        <div id="compare-dialog-controls" className="compare-controls">
          <label className="compare-diff-toggle">
            <input
              type="checkbox"
              id="compare-only-diffs"
              checked={onlyDiffs}
              onChange={(event) => setOnlyDiffs(event.target.checked)}
            />
            <span>Показать только различия</span>
          </label>
          <button
            type="button"
            id="compare-clear-btn"
            className="button button--secondary compare-clear-btn"
            onClick={handleClear}
          >
            Очистить список
          </button>
        </div>
      )}

      <div id="compare-dialog-body" className="compare-dialog__body">
        {items.length === 0 ? (
          <>
            <p className="favorites-dialog__empty">
              Добавьте от 2 до 4 товаров кнопкой «⇄» на карточках в каталоге, чтобы сравнить цены, скидки, рейтинг и характеристики.
            </p>
            <div className="compare-empty-actions">
              <button
                type="button"
                id="compare-demo-btn"
                className="button button--primary"
                onClick={handleLoadDemo}
              >
                Сравнить 3 популярных товара
              </button>
              <a className="button button--secondary" href="catalog.html">
                Перейти в каталог
              </a>
            </div>
          </>
        ) : (
          <div className="table-wrapper">
            <table className="product-table compare-table">
              <caption className="sr-only">Таблица сравнения выбранных товаров</caption>
              <thead>
                <tr>
                  <th scope="col">Характеристика</th>
                  {items.map((item) => (
                    <th key={item.id} scope="col" className="compare-table__head-cell">
                      <div className="compare-col-head">
                        <img
                          className="compare-col-head__img"
                          src={`images/${item.image}-360.webp`}
                          alt={item.imageAlt}
                          width="64"
                          height="64"
                        />
                        <a className="compare-col-head__title" href={`product.html?id=${item.id}`}>
                          {item.title}
                        </a>
                        <button
                          type="button"
                          className="compare-col-head__remove"
                          onClick={() => handleRemove(item.id)}
                        >
                          Убрать
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={items.length + 1}>
                      Все характеристики выбранных товаров совпадают.
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      {row.values.map((cell, idx) => (
                        <td key={idx} className={cell.best ? 'compare-table__best' : undefined}>
                          <span>{cell.text}</span>
                          {cell.best && cell.badge && (
                            <span className="compare-best-tag">{cell.badge}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
                <tr>
                  <th scope="row">Покупка</th>
                  {items.map((item) => (
                    <td key={item.id}>
                      {item.isAvailable ? (
                        <button
                          type="button"
                          className="button button--primary favorites-row__btn"
                          data-add-cart={String(item.id)}
                        >
                          В корзину
                        </button>
                      ) : (
                        <span>Нет в наличии</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </dialog>
  );
}
