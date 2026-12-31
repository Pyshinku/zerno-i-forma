'use strict';

(() => {
  /* ========================================================================
     1. Catalog Data
     ======================================================================== */
  const PRODUCTS = [
    {
      id: 'ethiopia-yirgacheffe',
      title: 'Ефіопія Їргачеффе, 250 г',
      category: 'Кава',
      price: 420,
      image: 'assets/images/product_1.jpg',
      alt: 'Пачка спешелті-кави Зерно і Форма Ефіопія Їргачеффе 250 г',
      description: 'Світле обсмаження під фільтр із нотами бергамоту та персика.',
    },
    {
      id: 'colombia-huila',
      title: 'Колумбія Уїла, 250 г',
      category: 'Кава',
      price: 390,
      image: 'assets/images/product_2.jpg',
      alt: 'Пачка спешелті-кави Зерно і Форма Колумбія Уїла 250 г',
      description: 'Збалансований еспресо з відтінками молочного шоколаду та фундука.',
    },
    {
      id: 'v60-ceramic',
      title: 'Пуровер V60 керамічний',
      category: 'Заварювання',
      price: 980,
      image: 'assets/images/product_3.jpg',
      alt: 'Керамічний пуровер V60 молочного кольору з паперовим фільтром',
      description: 'Класична керамічна воронка зі спіральними ребрами.',
    },
    {
      id: 'gooseneck-kettle',
      title: 'Чайник із тонким носиком 600 мл',
      category: 'Заварювання',
      price: 1650,
      image: 'assets/images/product_4.jpg',
      alt: 'Матовий чорний чайник із тонким носиком 600 мл для пуровера',
      description: 'Матова нержавіюча сталь для точного контролю протоки.',
    },
    {
      id: 'ceramic-cup-tlo',
      title: 'Керамічна чашка «Тло» 220 мл',
      category: 'Посуд',
      price: 460,
      image: 'assets/images/product_5.jpg',
      alt: 'Фактурна керамічна чашка ручної роботи з кавою на блюдці',
      description: 'Фактурна кераміка ручної роботи, що утримує тепло.',
    },
    {
      id: 'glass-server-500',
      title: 'Скляний сервер 500 мл',
      category: 'Посуд',
      price: 720,
      image: 'assets/images/product_6.jpg',
      alt: 'Прозорий скляний сервер 500 мл із мірною шкалою та фільтр-кавою',
      description: 'Термостійке боросилікатне скло з мірною шкалою.',
    },
  ];

  const STORAGE_KEY = 'zerno_forma_cart_v1';

  /* ========================================================================
     2. Application State
     ======================================================================== */
  const state = {
    category: 'Усі',
    searchQuery: '',
    cart: loadCartFromStorage(),
    isCartOpen: false,
    lastFocusedElement: null,
  };

  /* ========================================================================
     3. DOM References
     ======================================================================== */
  const dom = {
    header: document.getElementById('site-header'),
    main: document.getElementById('main-content'),
    footer: document.getElementById('site-footer'),
    navLinks: Array.from(document.querySelectorAll('[data-nav-link]')),
    filterButtons: Array.from(document.querySelectorAll('.filter-btn')),
    searchInput: document.getElementById('catalog-search'),
    searchClearBtn: document.getElementById('search-clear-btn'),
    catalogCounter: document.getElementById('catalog-counter'),
    productsGrid: document.getElementById('products-grid'),
    catalogEmpty: document.getElementById('catalog-empty'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    cartOpenBtn: document.getElementById('cart-open-btn'),
    cartBadge: document.getElementById('cart-badge'),
    cartBackdrop: document.getElementById('cart-backdrop'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartCloseBtn: document.getElementById('cart-close-btn'),
    cartEmpty: document.getElementById('cart-empty'),
    cartGoCatalogBtn: document.getElementById('cart-go-catalog-btn'),
    cartContent: document.getElementById('cart-content'),
    cartItemsList: document.getElementById('cart-items-list'),
    cartTotalValue: document.getElementById('cart-total-value'),
    cartClearBtn: document.getElementById('cart-clear-btn'),
    checkoutForm: document.getElementById('checkout-form'),
    orderSuccess: document.getElementById('order-success'),
    contactForm: document.getElementById('contact-form'),
    contactResult: document.getElementById('contact-result'),
    announcer: document.getElementById('sr-announcer'),
  };

  /* ========================================================================
     4. Utility Helpers
     ======================================================================== */
  function formatPrice(amount) {
    return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₴`;
  }

  function announce(message) {
    if (!dom.announcer) return;
    dom.announcer.textContent = '';
    requestAnimationFrame(() => {
      dom.announcer.textContent = message;
    });
  }

  function loadCartFromStorage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (entry) =>
          entry &&
          typeof entry.id === 'string' &&
          Number.isInteger(entry.qty) &&
          entry.qty > 0 &&
          PRODUCTS.some((p) => p.id === entry.id)
      );
    } catch {
      return [];
    }
  }

  function saveCartToStorage() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }

  function createSvgIcon(paths, size = 18) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('icon');

    paths.forEach((d) => {
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    });
    return svg;
  }

  /* ========================================================================
     5. Catalog Rendering, Filtering & Live Search
     ======================================================================== */
  function getFilteredProducts() {
    const query = state.searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory = state.category === 'Усі' || product.category === state.category;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    });
  }

  function formatItemsCountUk(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} позиція`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} позиції`;
    return `${count} позицій`;
  }

  function renderCatalog() {
    const items = getFilteredProducts();
    dom.productsGrid.replaceChildren();

    dom.catalogCounter.textContent = `Показано: ${formatItemsCountUk(items.length)} із ${PRODUCTS.length}`;

    if (items.length === 0) {
      dom.productsGrid.hidden = true;
      dom.catalogEmpty.hidden = false;
      return;
    }

    dom.productsGrid.hidden = false;
    dom.catalogEmpty.hidden = true;

    const fragment = document.createDocumentFragment();

    items.forEach((product, index) => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.style.animationDelay = `${index * 45}ms`;

      const media = document.createElement('div');
      media.className = 'product-media';

      const img = document.createElement('img');
      img.src = product.image;
      img.alt = product.alt;
      img.width = 2336;
      img.height = 1752;
      img.loading = 'lazy';
      img.decoding = 'async';

      const badge = document.createElement('span');
      badge.className = 'product-category';
      badge.textContent = product.category;

      media.append(img, badge);

      const body = document.createElement('div');
      body.className = 'product-body';

      const title = document.createElement('h3');
      title.className = 'product-title';
      title.textContent = product.title;

      const desc = document.createElement('p');
      desc.className = 'product-desc';
      desc.textContent = product.description;

      const footer = document.createElement('div');
      footer.className = 'product-footer';

      const priceRow = document.createElement('div');
      priceRow.className = 'product-price-row';

      const price = document.createElement('span');
      price.className = 'product-price';
      price.textContent = formatPrice(product.price);

      const stock = document.createElement('span');
      stock.className = 'product-stock';
      stock.textContent = 'В наявності';

      priceRow.append(price, stock);

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn-add-cart';
      addBtn.dataset.productId = product.id;

      const plusIcon = createSvgIcon(['M12 5v14', 'M5 12h14'], 16);
      const btnText = document.createElement('span');
      btnText.textContent = 'Додати в кошик';
      addBtn.append(plusIcon, btnText);

      addBtn.addEventListener('click', () => handleAddToCart(product.id, addBtn));

      footer.append(priceRow, addBtn);
      body.append(title, desc, footer);
      card.append(media, body);
      fragment.appendChild(card);
    });

    dom.productsGrid.appendChild(fragment);
  }

  function handleAddToCart(productId, buttonEl) {
    const product = PRODUCTS.find((item) => item.id === productId);
    if (!product) return;

    const existing = state.cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id: productId, qty: 1 });
    }

    saveCartToStorage();
    dom.orderSuccess.hidden = true;
    renderCart();
    popCartBadge();
    announce(`Додано в кошик: ${product.title}`);

    // Tactile micro-interaction: brief checkmark confirmation on clicked button
    if (buttonEl && !buttonEl.classList.contains('is-added')) {
      buttonEl.classList.add('is-added');
      const checkIcon = createSvgIcon(['M20 6 9 17l-5-5'], 16);
      const addedLabel = document.createElement('span');
      addedLabel.textContent = 'Додано в кошик';
      buttonEl.replaceChildren(checkIcon, addedLabel);

      window.setTimeout(() => {
        if (!buttonEl.isConnected) return;
        buttonEl.classList.remove('is-added');
        const plusIcon = createSvgIcon(['M12 5v14', 'M5 12h14'], 16);
        const defaultLabel = document.createElement('span');
        defaultLabel.textContent = 'Додати в кошик';
        buttonEl.replaceChildren(plusIcon, defaultLabel);
      }, 950);
    }
  }

  function popCartBadge() {
    dom.cartBadge.classList.remove('is-popping');
    void dom.cartBadge.offsetWidth;
    dom.cartBadge.classList.add('is-popping');
  }

  /* ========================================================================
     6. Shopping Cart Rendering & Drawer Focus Trap
     ======================================================================== */
  function getCartTotalCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartTotalPrice() {
    return state.cart.reduce((sum, entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.id);
      return sum + (product ? product.price * entry.qty : 0);
    }, 0);
  }

  function updateItemQty(productId, delta) {
    const entry = state.cart.find((item) => item.id === productId);
    if (!entry) return;

    entry.qty += delta;
    if (entry.qty <= 0) {
      state.cart = state.cart.filter((item) => item.id !== productId);
    }
    saveCartToStorage();
    renderCart();
  }

  function removeCartItem(productId) {
    state.cart = state.cart.filter((item) => item.id !== productId);
    saveCartToStorage();
    renderCart();
  }

  function clearCart() {
    state.cart = [];
    saveCartToStorage();
    dom.orderSuccess.hidden = true;
    renderCart();
    announce('Кошик очищено');
  }

  function renderCart() {
    const totalCount = getCartTotalCount();
    dom.cartBadge.textContent = String(totalCount);
    dom.cartOpenBtn.setAttribute(
      'aria-label',
      totalCount > 0 ? `Відкрити кошик, товарів: ${totalCount}` : 'Відкрити кошик'
    );

    const showingOrderConfirmation = !dom.orderSuccess.hidden;

    if (state.cart.length === 0) {
      dom.cartContent.hidden = true;
      dom.cartEmpty.hidden = showingOrderConfirmation;
      dom.cartItemsList.replaceChildren();
      dom.cartTotalValue.textContent = formatPrice(0);
      return;
    }

    dom.cartEmpty.hidden = true;
    dom.orderSuccess.hidden = true;
    dom.cartContent.hidden = false;

    dom.cartItemsList.replaceChildren();
    const fragment = document.createDocumentFragment();

    state.cart.forEach((entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.id);
      if (!product) return;

      const li = document.createElement('li');
      li.className = 'cart-item';

      const img = document.createElement('img');
      img.className = 'cart-item-thumb';
      img.src = product.image;
      img.alt = product.title;
      img.width = 64;
      img.height = 64;

      const info = document.createElement('div');
      info.className = 'cart-item-info';

      const title = document.createElement('p');
      title.className = 'cart-item-title';
      title.textContent = product.title;

      const price = document.createElement('span');
      price.className = 'cart-item-price';
      price.textContent = `${formatPrice(product.price * entry.qty)}`;

      const actions = document.createElement('div');
      actions.className = 'cart-item-actions';

      const qtyControl = document.createElement('div');
      qtyControl.className = 'qty-control';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'qty-btn';
      decBtn.textContent = '−';
      decBtn.setAttribute('aria-label', `Зменшити кількість: ${product.title}`);
      decBtn.addEventListener('click', () => updateItemQty(product.id, -1));

      const qtyVal = document.createElement('span');
      qtyVal.className = 'qty-value';
      qtyVal.textContent = String(entry.qty);

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'qty-btn';
      incBtn.textContent = '+';
      incBtn.setAttribute('aria-label', `Збільшити кількість: ${product.title}`);
      incBtn.addEventListener('click', () => updateItemQty(product.id, 1));

      qtyControl.append(decBtn, qtyVal, incBtn);
      actions.appendChild(qtyControl);
      info.append(title, price, actions);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'cart-item-remove';
      removeBtn.setAttribute('aria-label', `Видалити ${product.title} з кошика`);
      removeBtn.appendChild(createSvgIcon(['M18 6 6 18', 'm6 6 12 12'], 16));
      removeBtn.addEventListener('click', () => removeCartItem(product.id));

      li.append(img, info, removeBtn);
      fragment.appendChild(li);
    });

    dom.cartItemsList.appendChild(fragment);
    dom.cartTotalValue.textContent = formatPrice(getCartTotalPrice());
  }

  function getFocusableElements(container) {
    const selector = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled])',
      'textarea:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',');
    return Array.from(container.querySelectorAll(selector)).filter(
      (el) => !el.closest('[hidden]') && el.offsetParent !== null
    );
  }

  function setBackgroundInert(isInert) {
    [dom.header, dom.main, dom.footer].forEach((section) => {
      if (!section) return;
      section.inert = isInert;
    });
  }

  function openCart() {
    if (state.isCartOpen) return;
    state.isCartOpen = true;
    state.lastFocusedElement = document.activeElement;

    dom.cartBackdrop.hidden = false;
    requestAnimationFrame(() => {
      dom.cartBackdrop.classList.add('is-open');
      dom.cartDrawer.classList.add('is-open');
    });

    dom.cartDrawer.setAttribute('aria-hidden', 'false');
    dom.cartOpenBtn.setAttribute('aria-expanded', 'true');
    setBackgroundInert(true);

    // Move keyboard focus safely into the dialog
    window.setTimeout(() => {
      dom.cartCloseBtn.focus();
    }, 60);
  }

  function closeCart() {
    if (!state.isCartOpen) return;
    state.isCartOpen = false;

    dom.cartBackdrop.classList.remove('is-open');
    dom.cartDrawer.classList.remove('is-open');
    dom.cartDrawer.setAttribute('aria-hidden', 'true');
    dom.cartOpenBtn.setAttribute('aria-expanded', 'false');
    setBackgroundInert(false);

    window.setTimeout(() => {
      if (!state.isCartOpen) {
        dom.cartBackdrop.hidden = true;
      }
    }, 360);

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    } else {
      dom.cartOpenBtn.focus();
    }
  }

  function handleDrawerKeydown(event) {
    if (!state.isCartOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeCart();
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusableElements(dom.cartDrawer);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  /* ========================================================================
     7. Form Validation (Deferred After Interaction + Accessible ARIA Sync)
     ======================================================================== */
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // Matches Ukrainian numbers: +380XXXXXXXXX, 380XXXXXXXXX, 0XXXXXXXXX with optional spaces/dashes/parens
  const UA_PHONE_REGEX = /^(?:\+?38)?[\s\-()]*(?:0\d{2})[\s\-()]*\d{3}[\s\-]*\d{2}[\s\-]*\d{2}$/;

  function validateField(input) {
    const value = input.value.trim();
    const name = input.name;

    if (!value) {
      return 'Помилка: це поле є обов’язковим для заповнення.';
    }

    if (name === 'name' || name === 'fullName') {
      if (value.length < 2) {
        return 'Помилка: введіть щонайменше 2 символи.';
      }
      return '';
    }

    if (name === 'phone') {
      if (!UA_PHONE_REGEX.test(value)) {
        return 'Помилка: введіть український номер у форматі +38 (0XX) XXX-XX-XX або 0XX XXX-XX-XX.';
      }
      return '';
    }

    if (name === 'email') {
      if (!EMAIL_REGEX.test(value)) {
        return 'Помилка: введіть коректну електронну адресу, наприклад name@example.com.';
      }
      return '';
    }

    if (name === 'address') {
      if (value.length < 5) {
        return 'Помилка: вкажіть місто та адресу або номер відділення (мін. 5 символів).';
      }
      return '';
    }

    if (name === 'message') {
      if (value.length < 10) {
        return 'Помилка: повідомлення має містити щонайменше 10 символів.';
      }
      return '';
    }

    return '';
  }

  function linkFieldError(input, errorId, isShown) {
    if (!errorId) return;
    const ids = (input.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (isShown) ids.push(errorId);
    if (ids.length > 0) {
      input.setAttribute('aria-describedby', ids.join(' '));
    } else {
      input.removeAttribute('aria-describedby');
    }
  }

  function showFieldState(input, errorMessage) {
    const errorId = input.dataset.error;
    const errorEl = errorId ? document.getElementById(errorId) : null;
    const isInvalid = Boolean(errorMessage);

    input.classList.toggle('is-invalid', isInvalid);
    input.classList.toggle('is-valid', !isInvalid && input.value.trim().length > 0);
    input.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
    linkFieldError(input, errorId, isInvalid);

    if (errorEl) {
      errorEl.replaceChildren();
      if (isInvalid) {
        const alertIcon = createSvgIcon(
          ['M12 9v4', 'M12 17h.01', 'M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z'],
          15
        );
        const textSpan = document.createElement('span');
        textSpan.textContent = errorMessage;
        errorEl.append(alertIcon, textSpan);
        errorEl.hidden = false;
      } else {
        errorEl.hidden = true;
      }
    }

    return !isInvalid;
  }

  function attachFormValidation(form, onValidSubmit) {
    const dirtyFields = new WeakSet();
    const fields = Array.from(form.querySelectorAll('input, textarea'));

    fields.forEach((field) => {
      field.addEventListener('blur', () => {
        if (field.value.trim().length > 0 || dirtyFields.has(field)) {
          dirtyFields.add(field);
          showFieldState(field, validateField(field));
        }
      });

      field.addEventListener('input', () => {
        if (dirtyFields.has(field)) {
          showFieldState(field, validateField(field));
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let firstInvalidField = null;

      fields.forEach((field) => {
        dirtyFields.add(field);
        const errorMsg = validateField(field);
        const valid = showFieldState(field, errorMsg);
        if (!valid && !firstInvalidField) {
          firstInvalidField = field;
        }
      });

      if (firstInvalidField) {
        firstInvalidField.focus();
        announce('Перевірте правильність заповнення форми.');
        return;
      }

      const formData = {};
      fields.forEach((field) => {
        formData[field.name] = field.value.trim();
      });

      onValidSubmit(formData, () => {
        form.reset();
        fields.forEach((field) => {
          dirtyFields.delete(field);
          field.classList.remove('is-invalid', 'is-valid');
          field.setAttribute('aria-invalid', 'false');
          linkFieldError(field, field.dataset.error, false);
          const errorEl = field.dataset.error ? document.getElementById(field.dataset.error) : null;
          if (errorEl) {
            errorEl.replaceChildren();
            errorEl.hidden = true;
          }
        });
      });
    });
  }

  /* ========================================================================
     8. XSS-Safe Order & Contact Confirmations (Strictly DOM + textContent)
     ======================================================================== */
  function renderOrderConfirmation(customerData, orderedItems, totalSum) {
    const orderNumber = `ZF-${String(Date.now()).slice(-6)}`;
    dom.orderSuccess.replaceChildren();

    const title = document.createElement('h3');
    title.className = 'order-success-title';
    title.textContent = `Замовлення ${orderNumber} оформлено`;

    const greeting = document.createElement('p');
    greeting.className = 'order-success-meta';
    greeting.textContent = `Дякуємо, ${customerData.fullName}! Ми отримали ваше замовлення та надішлемо підтвердження на ${customerData.email}.`;

    const delivery = document.createElement('p');
    delivery.className = 'order-success-meta';
    delivery.textContent = `Доставка: ${customerData.address} · Телефон: ${customerData.phone}`;

    const list = document.createElement('ul');
    list.className = 'order-success-list';
    orderedItems.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = `${item.title} × ${item.qty} — ${formatPrice(item.price * item.qty)}`;
      list.appendChild(li);
    });

    const totalLine = document.createElement('p');
    totalLine.className = 'order-success-meta';
    const strongTotal = document.createElement('strong');
    strongTotal.textContent = `Сума до сплати: ${formatPrice(totalSum)}`;
    totalLine.appendChild(strongTotal);

    const continueBtn = document.createElement('button');
    continueBtn.type = 'button';
    continueBtn.className = 'btn btn-secondary';
    continueBtn.textContent = 'Повернутися до каталогу';
    continueBtn.addEventListener('click', () => {
      dom.orderSuccess.hidden = true;
      renderCart();
      closeCart();
    });

    dom.orderSuccess.append(title, greeting, delivery, list, totalLine, continueBtn);
    dom.orderSuccess.hidden = false;
  }

  function renderContactConfirmation(data) {
    dom.contactResult.replaceChildren();

    const title = document.createElement('p');
    title.className = 'form-result-title';
    title.textContent = 'Повідомлення успішно надіслано';

    const body = document.createElement('p');
    body.className = 'form-result-body';
    body.textContent = `Дякуємо, ${data.name}! Ми отримали ваш запит («${data.message}») і відповімо на ${data.email}.`;

    dom.contactResult.append(title, body);
    dom.contactResult.hidden = false;
  }

  /* ========================================================================
     9. Active Navigation Link Tracking on Scroll
     ======================================================================== */
  function initScrollSpy() {
    const sections = ['about', 'catalog', 'journal', 'contacts']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!('IntersectionObserver' in window) || sections.length === 0) return;

    const setActive = (activeId) => {
      dom.navLinks.forEach((link) => {
        const isCurrent = link.dataset.navLink === activeId;
        link.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ========================================================================
     10. Event Binding & Initialization
     ======================================================================== */
  function bindEvents() {
    // Category filters
    dom.filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.category || 'Усі';
        dom.filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        renderCatalog();
      });
    });

    // Live search
    dom.searchInput.addEventListener('input', () => {
      state.searchQuery = dom.searchInput.value;
      dom.searchClearBtn.hidden = state.searchQuery.length === 0;
      renderCatalog();
    });

    dom.searchClearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      dom.searchInput.value = '';
      dom.searchClearBtn.hidden = true;
      renderCatalog();
      dom.searchInput.focus();
    });

    // Empty state reset
    dom.resetFiltersBtn.addEventListener('click', () => {
      state.category = 'Усі';
      state.searchQuery = '';
      dom.searchInput.value = '';
      dom.searchClearBtn.hidden = true;
      dom.filterButtons.forEach((btn) => {
        const isAll = btn.dataset.category === 'Усі';
        btn.classList.toggle('is-active', isAll);
        btn.setAttribute('aria-pressed', isAll ? 'true' : 'false');
      });
      renderCatalog();
    });

    // Cart drawer toggles
    dom.cartOpenBtn.addEventListener('click', openCart);
    dom.cartCloseBtn.addEventListener('click', closeCart);
    dom.cartBackdrop.addEventListener('click', closeCart);
    dom.cartClearBtn.addEventListener('click', clearCart);
    dom.cartGoCatalogBtn.addEventListener('click', () => {
      closeCart();
      const catalogSection = document.getElementById('catalog');
      if (catalogSection) {
        catalogSection.scrollIntoView({ behavior: 'smooth' });
      }
    });

    document.addEventListener('keydown', handleDrawerKeydown);

    // Checkout form submission
    attachFormValidation(dom.checkoutForm, (data, resetForm) => {
      const orderedItems = state.cart
        .map((entry) => {
          const product = PRODUCTS.find((p) => p.id === entry.id);
          return product ? { title: product.title, price: product.price, qty: entry.qty } : null;
        })
        .filter(Boolean);

      if (orderedItems.length === 0) return;

      const totalSum = getCartTotalPrice();
      state.cart = [];
      saveCartToStorage();
      resetForm();
      renderOrderConfirmation(data, orderedItems, totalSum);
      renderCart();
      announce('Замовлення успішно оформлено.');
    });

    // Contact feedback form submission
    attachFormValidation(dom.contactForm, (data, resetForm) => {
      renderContactConfirmation(data);
      resetForm();
      announce('Повідомлення надіслано.');
    });
  }

  function init() {
    renderCatalog();
    renderCart();
    bindEvents();
    initScrollSpy();
  }

  init();
})();
