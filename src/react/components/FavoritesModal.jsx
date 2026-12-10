import React, { useState, useEffect, useMemo, useRef } from 'react';

function getFavoriteIds() {
  if (typeof window.readFavorites === 'function') {
    return window.readFavorites();
  }
  return [];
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

function formatRub(value) {
  if (typeof window.formatPrice === 'function') {
    return window.formatPrice(value);
  }
  return `${value.toLocaleString('ru-RU')} руб.`;
}

export default function FavoritesModal() {
  const [favIds, setFavIds] = useState(getFavoriteIds);
  const dialogRef = useRef(null);

  const favItems = useMemo(() => {
    const catalog = getAllProducts();
    return catalog.filter((item) => favIds.includes(item.id));
  }, [favIds]);

  useEffect(() => {
    const sync = () => setFavIds(getFavoriteIds());
    const openModal = () => {
      sync();
      dialogRef.current?.showModal();
    };

    const trigger = document.getElementById('header-fav-btn');
    trigger?.addEventListener('click', openModal);
    document.addEventListener('favorites:changed', sync);

    return () => {
      trigger?.removeEventListener('click', openModal);
      document.removeEventListener('favorites:changed', sync);
    };
  }, []);

  function handleBackdropClick(event) {
    if (event.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  }

  function handleRemove(productId) {
    if (typeof window.toggleFavorite === 'function') {
      window.toggleFavorite(productId);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id="favorites-dialog"
      className="order-dialog favorites-dialog"
      aria-labelledby="favorites-dialog-title"
      onClick={handleBackdropClick}
    >
      <div className="favorites-dialog__header">
        <h2 id="favorites-dialog-title" className="order-dialog__title">
          Избранные товары
        </h2>
        <button
          type="button"
          id="close-favorites-dialog"
          className="icon-btn"
          aria-label="Закрыть окно избранного"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
      </div>

      <div id="favorites-dialog-body" className="favorites-dialog__body">
        {favItems.length === 0 ? (
          <>
            <p className="favorites-dialog__empty">
              В избранном пока нет товаров. Нажмите на сердечко на любой карточке в каталоге.
            </p>
            <a className="button button--primary" href="catalog.html">
              Перейти в каталог
            </a>
          </>
        ) : (
          favItems.map((item) => (
            <div key={item.id} className="favorites-row">
              <img
                className="favorites-row__img"
                src={`images/${item.image}-360.webp`}
                alt={item.imageAlt}
                width="56"
                height="56"
              />
              <div className="favorites-row__info">
                <a className="favorites-row__title" href={`product.html?id=${item.id}`}>
                  {item.title}
                </a>
                <p className="favorites-row__price">{formatRub(getFinalPrice(item))}</p>
              </div>
              <div className="favorites-row__actions">
                {item.isAvailable && (
                  <button
                    type="button"
                    className="button button--primary favorites-row__btn"
                    data-add-cart={String(item.id)}
                  >
                    В корзину
                  </button>
                )}
                <button
                  type="button"
                  className="button button--secondary favorites-row__btn"
                  onClick={() => handleRemove(item.id)}
                >
                  Убрать
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </dialog>
  );
}
