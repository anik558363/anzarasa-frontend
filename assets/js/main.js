document.addEventListener('DOMContentLoaded', () => {
  const CART_KEY = 'anzarasa_cart_v1';
  const WISHLIST_KEY = 'anzarasa_wishlist_v1';
  const LANG_KEY = 'anzarasa_lang_v1';

  const cartCountEl = document.getElementById('cartCount');
  const cartItemsList = document.getElementById('cartItemsList');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const toastEl = document.getElementById('cartToast');
  const toastMsg = document.getElementById('toastMessage');
  const toast = toastEl && window.bootstrap ? new window.bootstrap.Toast(toastEl, { delay: 2200 }) : null;

  const readStorageArray = (key) => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  let cart = readStorageArray(CART_KEY);
  let wishlist = readStorageArray(WISHLIST_KEY);

  const getCurrentLang = () => (document.documentElement.lang === 'ar' ? 'ar' : 'en');

  const showToast = (message) => {
    if (toastMsg && toast) {
      toastMsg.textContent = message;
      toast.show();
    }
  };

  const addItemToCart = (name, unitPrice, qtyToAdd = 1) => {
    const safeQty = Math.max(1, Number(qtyToAdd) || 1);
    const safePrice = Math.max(0, Number(unitPrice) || 0);
    const existing = cart.find((item) => item.name === name);
    if (existing) {
      existing.qty += safeQty;
    } else {
      cart.push({ name, price: safePrice, qty: safeQty });
    }
    saveAndRenderCart();

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    showToast(
      getCurrentLang() === 'ar'
        ? `تمت إضافة ${name} إلى السلة (${totalQty})`
        : `${name} added to cart (${totalQty})`
    );
  };

  const saveAndRenderCart = () => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    const lang = getCurrentLang();
    const currency = lang === 'ar' ? 'ر.س' : 'SAR';
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0);

    if (cartCountEl) cartCountEl.textContent = String(totalQty);
    if (cartSubtotal) cartSubtotal.textContent = `${currency} ${subtotal}`;

    if (!cartItemsList) return;
    cartItemsList.innerHTML = '';

    if (!cart.length) {
      const empty = document.createElement('p');
      empty.className = 'text-muted mb-0';
      empty.textContent = lang === 'ar' ? 'سلة التسوق فارغة.' : 'Your cart is empty.';
      cartItemsList.appendChild(empty);
      return;
    }

    cart.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'd-flex justify-content-between align-items-center gap-2 py-2 border-bottom';

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'fw-semibold';
      title.textContent = item.name;
      const meta = document.createElement('div');
      meta.className = 'text-muted small';
      meta.textContent = `${currency} ${item.price} × ${item.qty}`;
      left.append(title, meta);

      const controls = document.createElement('div');
      controls.className = 'd-flex align-items-center gap-1';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'btn btn-sm btn-outline-secondary py-0 px-2';
      decBtn.textContent = '−';
      decBtn.addEventListener('click', () => {
        item.qty -= 1;
        if (item.qty <= 0) cart.splice(index, 1);
        saveAndRenderCart();
      });

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'btn btn-sm btn-outline-secondary py-0 px-2';
      incBtn.textContent = '+';
      incBtn.addEventListener('click', () => {
        item.qty += 1;
        saveAndRenderCart();
      });

      const remBtn = document.createElement('button');
      remBtn.type = 'button';
      remBtn.className = 'btn btn-sm btn-outline-danger py-0 px-2';
      remBtn.innerHTML = '<i class="bi bi-trash"></i>';
      remBtn.setAttribute('aria-label', 'Remove item');
      remBtn.addEventListener('click', () => {
        cart.splice(index, 1);
        saveAndRenderCart();
      });

      const total = document.createElement('div');
      total.className = 'fw-bold text-gold ms-2 text-nowrap';
      total.textContent = `${currency} ${item.price * item.qty}`;

      controls.append(decBtn, incBtn, remBtn, total);
      row.append(left, controls);
      cartItemsList.appendChild(row);
    });
  };

  // Add to cart (grid cards)
  document.querySelectorAll('.add-to-cart').forEach((btn) => {
    btn.addEventListener('click', () => {
      addItemToCart(btn.dataset.product || 'Item', Number(btn.dataset.price || 0), 1);
    });
  });

  // Clear cart
  clearCartBtn?.addEventListener('click', () => {
    cart = [];
    saveAndRenderCart();
  });

  // Wishlist persistence
  const syncWishlistUI = () => {
    document.querySelectorAll('.wishlist-btn').forEach((btn) => {
      const card = btn.closest('.product-item');
      const title = card?.dataset.title || '';
      const active = wishlist.includes(title);
      btn.classList.toggle('active', active);
      const icon = btn.querySelector('i');
      if (icon) {
        icon.classList.toggle('bi-heart', !active);
        icon.classList.toggle('bi-heart-fill', active);
      }
    });
  };

  document.querySelectorAll('.wishlist-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-item');
      const title = card?.dataset.title || '';
      if (!title) return;
      if (wishlist.includes(title)) {
        wishlist = wishlist.filter((item) => item !== title);
      } else {
        wishlist.push(title);
      }
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
      syncWishlistUI();
    });
  });

  syncWishlistUI();

  // Search filter + empty message
  const searchInput = document.getElementById('searchInput');
  const productGrid = document.getElementById('productGrid');
  const productItems = document.querySelectorAll('.product-item');
  let emptySearchEl = null;

  const ensureEmptySearchEl = () => {
    if (!productGrid || emptySearchEl) return;
    emptySearchEl = document.createElement('div');
    emptySearchEl.className = 'col-12 text-center text-muted py-4 d-none';
    productGrid.appendChild(emptySearchEl);
  };

  const runSearchFilter = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    productItems.forEach((item) => {
      const title = (item.dataset.title || '').toLowerCase();
      const match = title.includes(q);
      item.style.display = match ? '' : 'none';
      if (match) visibleCount += 1;
    });

    ensureEmptySearchEl();
    if (emptySearchEl) {
      emptySearchEl.textContent =
        getCurrentLang() === 'ar' ? 'لا توجد منتجات مطابقة.' : 'No matching products found.';
      emptySearchEl.classList.toggle('d-none', visibleCount > 0);
    }
  };

  searchInput?.addEventListener('input', runSearchFilter);

  // Hero carousel counter (01 / 03)
  const heroCarousel = document.getElementById('heroCarousel');
  const heroCounter = document.getElementById('heroCounter');
  if (heroCarousel && heroCounter) {
    const slides = heroCarousel.querySelectorAll('.carousel-item');
    const totalSlides = slides.length;
    const updateCounter = (index) => {
      const safeIndex = ((index % totalSlides) + totalSlides) % totalSlides;
      heroCounter.textContent = `${String(safeIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
    };

    const initialIndex = Array.from(slides).findIndex((el) => el.classList.contains('active'));
    updateCounter(initialIndex >= 0 ? initialIndex : 0);

    heroCarousel.addEventListener('slid.bs.carousel', (event) => {
      updateCounter(event.to ?? 0);
    });
  }

  // Bilingual EN / AR + RTL switcher
  const translations = {
    en: {
      top_quality: 'Premium Quality',
      top_payment: 'Secure Payment',
      top_support: 'Dedicated Support',
      nav_home: 'Home',
      nav_men: 'Men',
      nav_thobes: 'Thobes',
      nav_bishts: 'Bishts',
      nav_women: 'Women',
      nav_abayas: 'Abayas',
      nav_hijabs: 'Hijabs & Sets',
      nav_kids: 'Kids',
      nav_about: 'About Us',
      nav_contact: 'Contact Us',
      search_placeholder: 'Search for products...',
      hero_title: 'Modest Fashion for a Better You',
      hero_sub: 'Premium Thobes, Elegant Abayas and Stylish Kids Wear',
      hero_slide2_title: 'Timeless Saudi Thobes',
      hero_slide2_sub: 'Crisp Tailoring, Breathable Fabric & All-Day Comfort',
      hero_slide3_title: 'Graceful Evening Abayas',
      hero_slide3_sub: 'Hand-Finished Embroidery for Eid, Majlis & Gatherings',
      shop_now: 'Shop Now',
      shop_now_arrow: 'Shop Now →',
      cat_men: "Men's Thobes",
      cat_men_sub: 'Timeless Elegance for Modern Men',
      cat_women: "Women's Abayas",
      cat_women_sub: 'Graceful & Stylish for Every Occasion',
      cat_kids: 'Kids Collection',
      cat_kids_sub: 'Comfortable & Stylish for Our Little Ones',
      best_sellers: 'Best Sellers',
      add_to_cart: 'Add to Cart',
      testimonials_title: 'What Our Customers Say'
    },
    ar: {
      top_quality: 'جودة عالية',
      top_payment: 'دفع آمن',
      top_support: 'دعم متواصل',
      nav_home: 'الرئيسية',
      nav_men: 'رجالي',
      nav_thobes: 'ثياب',
      nav_bishts: 'بشوت',
      nav_women: 'نسائي',
      nav_abayas: 'عبايات',
      nav_hijabs: 'طرح وأطقم',
      nav_kids: 'أطفال',
      nav_about: 'من نحن',
      nav_contact: 'تواصل معنا',
      search_placeholder: 'ابحث عن المنتجات...',
      hero_title: 'أزياء محتشمة لإطلالة أفضل',
      hero_sub: 'ثياب فاخرة، عبايات أنيقة وملابس أطفال عصرية',
      hero_slide2_title: 'ثياب سعودية أصيلة',
      hero_slide2_sub: 'تفصيل متقن وخامة مريحة طوال اليوم',
      hero_slide3_title: 'عبايات مساء أنيقة',
      hero_slide3_sub: 'تطريز فاخر للعيد والمناسبات',
      shop_now: 'تسوق الآن',
      shop_now_arrow: 'تسوق الآن ←',
      cat_men: 'ثياب رجالية',
      cat_men_sub: 'أناقة خالدة للرجل العصري',
      cat_women: 'عبايات نسائية',
      cat_women_sub: 'إطلالة راقية لكل مناسبة',
      cat_kids: 'مجموعة الأطفال',
      cat_kids_sub: 'راحة وأناقة لصغارنا',
      best_sellers: 'الأكثر مبيعاً',
      add_to_cart: 'أضف إلى السلة',
      testimonials_title: 'آراء عملائنا'
    }
  };

  const bootstrapCss = document.getElementById('bootstrap-css');
  const langButtons = document.querySelectorAll('[data-lang]');
  let onLanguageChanged = null;

  const applyLanguage = (lang) => {
    const resolvedLang = translations[lang] ? lang : 'en';
    const isAr = resolvedLang === 'ar';
    const dict = translations[resolvedLang];

    localStorage.setItem(LANG_KEY, resolvedLang);
    document.documentElement.lang = resolvedLang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';

    if (bootstrapCss) {
      const targetHref = isAr
        ? 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css'
        : 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
      if (bootstrapCss.getAttribute('href') !== targetHref) {
        bootstrapCss.setAttribute('href', targetHref);
      }
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key]) el.setAttribute('placeholder', dict[key]);
    });

    langButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.lang === resolvedLang);
    });

    saveAndRenderCart();
    runSearchFilter();
    if (typeof onLanguageChanged === 'function') onLanguageChanged();
  };

  const urlLang = new URLSearchParams(window.location.search).get('lang');
  const savedLang = urlLang || localStorage.getItem(LANG_KEY) || 'en';
  applyLanguage(savedLang);

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  // Testimonials cycle
  const testimonialsRow = document.getElementById('testimonialsRow');
  const tPrev = document.getElementById('testimonialPrev');
  const tNext = document.getElementById('testimonialNext');

  tNext?.addEventListener('click', () => {
    const first = testimonialsRow?.firstElementChild;
    if (first && testimonialsRow) testimonialsRow.appendChild(first);
  });

  tPrev?.addEventListener('click', () => {
    const last = testimonialsRow?.lastElementChild;
    if (last && testimonialsRow) testimonialsRow.prepend(last);
  });

  // product-details.html logic
  const mainImg = document.getElementById('pdpMainImg');
  const thumbs = document.querySelectorAll('.anz-pdp-thumb');
  const colorBtns = document.querySelectorAll('.anz-swatch');
  const sizeBtns = document.querySelectorAll('.anz-size-btn');
  const colorLabel = document.getElementById('pdpColorLabel');
  const sizeLabel = document.getElementById('pdpSizeLabel');
  const qtyBox = document.querySelector('.anz-qty-box');
  const liveSubtotalEl = document.getElementById('pdpLiveSubtotal');
  const qtyInput = document.getElementById('pdpQtyInput');
  const qtyMinus = document.getElementById('pdpQtyMinus');
  const qtyPlus = document.getElementById('pdpQtyPlus');
  const addToCartBtn = document.getElementById('pdpAddToCartBtn');
  const orderNowBtn = document.getElementById('pdpOrderNowBtn');
  const waLink = document.getElementById('pdpWhatsappOrder');

  if (mainImg || addToCartBtn) {
    const baseTitle = addToCartBtn?.dataset.product || 'Classic White Thobe';
    const unitPrice = Number(qtyBox?.dataset.unitPrice || addToCartBtn?.dataset.price || 240);
    const maxQty = Math.max(1, Number(qtyBox?.dataset.maxQty || 18));

    let selectedColor = colorLabel?.textContent?.trim() || 'Pure White';
    let selectedSize = sizeLabel?.textContent?.trim() || '56';
    let qty = Math.max(1, Number(qtyInput?.value || 1));

    const syncWhatsappUrl = () => {
      if (!waLink) return;
      const text = `Assalamu Alaikum, I want to order ${baseTitle} (Color: ${selectedColor}, Size: ${selectedSize}, Qty: ${qty}, Price: SAR ${unitPrice}).`;
      waLink.href = `https://wa.me/966500000000?text=${encodeURIComponent(text)}`;
    };

    const syncQtyUI = () => {
      if (qtyInput) qtyInput.value = String(qty);
      if (qtyMinus) qtyMinus.disabled = qty <= 1;
      if (qtyPlus) qtyPlus.disabled = qty >= maxQty;
      if (liveSubtotalEl) {
        const currency = getCurrentLang() === 'ar' ? 'ر.س' : 'SAR';
        liveSubtotalEl.textContent = `${currency} ${qty * unitPrice}`;
      }
      syncWhatsappUrl();
    };

    onLanguageChanged = syncQtyUI;

    const pdpStage = document.querySelector('.anz-pdp-stage');
    const resetZoom = () => {
      if (!pdpStage) return;
      pdpStage.classList.remove('is-zoomed');
      pdpStage.style.removeProperty('--zoom-x');
      pdpStage.style.removeProperty('--zoom-y');
    };

    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => {
        thumbs.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (mainImg && btn.dataset.src) mainImg.src = btn.dataset.src;
        resetZoom();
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
      syncQtyUI();
    });

    qtyPlus?.addEventListener('click', () => {
      qty = Math.min(maxQty, qty + 1);
      syncQtyUI();
    });

    const addSelectedVariant = () => {
      const variantName = `${baseTitle} (${selectedColor}, Size ${selectedSize})`;
      addItemToCart(variantName, unitPrice, qty);
    };

    addToCartBtn?.addEventListener('click', addSelectedVariant);

    orderNowBtn?.addEventListener('click', () => {
      addSelectedVariant();
      const offcanvasEl = document.getElementById('cartOffcanvas');
      if (offcanvasEl && window.bootstrap) {
        window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl).show();
      }
    });

    if (pdpStage && mainImg) {
      const isTouch = window.matchMedia('(hover: none)').matches;

      const updateOrigin = (clientX, clientY) => {
        const rect = pdpStage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
        const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
        pdpStage.style.setProperty('--zoom-x', `${x.toFixed(1)}%`);
        pdpStage.style.setProperty('--zoom-y', `${y.toFixed(1)}%`);
      };

      if (!isTouch) {
        pdpStage.addEventListener('mouseenter', (e) => {
          updateOrigin(e.clientX, e.clientY);
          pdpStage.classList.add('is-zoomed');
        });
        pdpStage.addEventListener('mousemove', (e) => updateOrigin(e.clientX, e.clientY));
        pdpStage.addEventListener('mouseleave', resetZoom);
      } else {
        pdpStage.addEventListener('click', (e) => {
          if (e.target.closest('.wishlist-btn, .deal-badge')) return;
          const next = !pdpStage.classList.contains('is-zoomed');
          if (next) updateOrigin(e.clientX, e.clientY);
          pdpStage.classList.toggle('is-zoomed', next);
        });
      }
    }

    syncQtyUI();
  }
});