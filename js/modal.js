/* ==========================================================================
   Модуль модального окна заявки (index.html)
   ========================================================================== */

function initOrderModal() {
  const orderDialog = document.getElementById('order-dialog');
  const closeDialogButton = document.getElementById('close-order-dialog');
  const selectedProductInput = document.getElementById('selected-product');
  const topicSelect = document.getElementById('order-topic');
  if (!orderDialog) return;

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('.product-card__button[data-product]');
    if (!trigger || trigger.disabled) return;

    const productName = trigger.dataset.product || '';
    if (selectedProductInput) {
      selectedProductInput.value = productName;
    }
    if (topicSelect && !topicSelect.value) {
      topicSelect.value = 'product';
    }

    orderDialog.showModal();
  });

  closeDialogButton?.addEventListener('click', () => {
    orderDialog.close();
  });

  orderDialog.addEventListener('click', (event) => {
    if (event.target === orderDialog) {
      orderDialog.close();
    }
  });
}
