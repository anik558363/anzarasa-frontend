document.addEventListener('DOMContentLoaded', () => {
  const CART_KEY = 'anzarasa_cart_v1';
  const UNIT_PRICE = 240;

  const mainImg = document.getElementById('pdpMainImg');
  const thumbs = document.querySelectorAll('.anz-pdp-thumb');
  const colorBtns = document.querySelectorAll('.anz-swatch');
  const sizeBtns = document.querySelectorAll('.anz-size-btn');
  const colorLabel = document.getElementById('pdpColorLabel');
  const sizeLabel = document.getElementById('pdpSizeLabel');
  const qtyInput = document.getElementById('pdpQtyInput');
  const qtyMinus = document.getElementById('pdpQtyMinus');
  const qtyPlus = document.getElementById('pdpQtyPlus');
  const addToCartBtn = document.getElementById('pdpAddToCartBtn');
  const orderNowBtn = document.getElementById('pdpOrderNowBtn');
  const waLink = document.getElementById('pdpWhatsappOrder');

  let selectedColor = colorLabel?.textContent?.trim() || 'Pure White';
  let selectedSize = sizeLabel?.textContent?.trim() || '56';
  let qty = 1;

  const syncWhatsappUrl = () => {
    if (!waLink) return;
    const text = `Assalamu Alaikum, I want to order Classic White Thobe (Color: ${selectedColor}, Size: ${selectedSize}, Qty: ${qty}, Price: SAR ${UNIT_PRICE}).`;
    waLink.href = `https://wa.me/966500000000?text=${encodeURIComponent(text)}`;
  };

  const addSelectedToCart = () => {
    const variantName = `Classic White Thobe (${selectedColor}, Size ${selectedSize})`;
    let cart = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      cart = Array.isArray(parsed) ? parsed : [];
    } catch {
      cart = [];
    }

    const existing = cart.find((item) => item.name === variantName);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ name: variantName, price: UNIT_PRICE, qty });
    }
    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    // Update badge & toast without double-firing main.js unit listener
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) cartCountEl.textContent = String(totalQty);

    const toastEl = document.getElementById('cartToast');
    const toastMsg = document.getElementById('toastMessage');
    if (toastEl && toastMsg && window.bootstrap) {
      toastMsg.textContent = `${variantName} added to cart (${totalQty})`;
      window.bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2200 }).show();
    }
  };

  thumbs.forEach((btn) => {
    btn.addEventListener('click', () => {
      thumbs.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (mainImg && btn.dataset.src) mainImg.src = btn.dataset.src;
    });
  });

  colorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      colorBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      selectedColor = btn.dataset.color || 'Pure White';
      if (colorLabel) colorLabel.textContent = selectedColor;
      syncWhatsappUrl();
    });
  });

  sizeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sizeBtns.forEach((b) => {
        b.classList.remove('btn-dark', 'is-active');
        b.classList.add('btn-outline-dark');
      });
      btn.classList.remove('btn-outline-dark');
      btn.classList.add('btn-dark', 'is-active');
      selectedSize = btn.dataset.size || '56';
      if (sizeLabel) sizeLabel.textContent = selectedSize;
      syncWhatsappUrl();
    });
  });

  qtyMinus?.addEventListener('click', () => {
    qty = Math.max(1, qty - 1);
    if (qtyInput) qtyInput.value = String(qty);
    syncWhatsappUrl();
  });

  qtyPlus?.addEventListener('click', () => {
    qty += 1;
    if (qtyInput) qtyInput.value = String(qty);
    syncWhatsappUrl();
  });

  addToCartBtn?.addEventListener('click', (e) => {
    e.stopImmediatePropagation();
    addSelectedToCart();
  });

  orderNowBtn?.addEventListener('click', () => {
    addSelectedToCart();
    const offcanvasEl = document.getElementById('cartOffcanvas');
    if (offcanvasEl && window.bootstrap) {
      window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl).show();
    }
  });

  syncWhatsappUrl();
});