/**
 * Nay's Treats Landing Page Interactions
 */

// Isi dengan nomor WhatsApp aktif (format internasional tanpa "+", misal: "6281234567890")
const WHATSAPP_NUMBER = '6285810111375';

const MENU_ITEMS = [
  { id: 'cake-regular', name: 'Dimsum Cake', price: 95000 },
  { id: 'cake-mini', name: 'Dimsum Cake Mini', price: 55000 },
  { id: 'flower-mini', name: 'Flower Dimsum Mini', price: 60000 },
  { id: 'mentai-1', name: 'Dimsum Mentai 1pcs', price: 3000 },
  { id: 'goreng-1', name: 'Dimsum Goreng 1pcs', price: 3000 },
  { id: 'kukus-4', name: 'Dimsum Kukus 4pcs', price: 9000 },
];

const LOCATIONS = {
  upi: {
    title: 'Indonesia University of Education',
    address:
      'Jl. Dr. Setiabudi No.229, Isola, Kec. Sukasari, Kota Bandung, Jawa Barat 40154',
    pickupLabel: 'UPI, Setiabudi',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Universitas+Pendidikan+Indonesia%2C+Jl.+Dr.+Setiabudi+No.229%2C+Bandung',
  },
  house: {
    title: 'Nay’s House (Pre-Order Pickup)',
    address:
      'Area Setiabudi – Isola, Kec. Sukasari, Kota Bandung (alamat lengkap dikirim setelah konfirmasi pre-order)',
    pickupLabel: 'Nay’s House',
  },
};

const CART_STORAGE_KEY = 'naysTreats.cart.v1';
const MAX_ITEM_QTY = 99;

const cart = loadCart();
const cartListeners = new Set();

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function loadCart() {
  const emptyCart = Object.fromEntries(MENU_ITEMS.map(({ id }) => [id, 0]));

  try {
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return emptyCart;

    MENU_ITEMS.forEach(({ id }) => {
      const qty = Number(saved[id]);
      if (Number.isInteger(qty) && qty > 0) emptyCart[id] = Math.min(qty, MAX_ITEM_QTY);
    });
  } catch {
    // Storage bisa diblokir (mode privat, cookie dimatikan) — keranjang tetap jalan tanpa disimpan.
  }

  return emptyCart;
}

function saveCart() {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Abaikan: keranjang tetap tersimpan di memori selama halaman terbuka.
  }
}

function getCartTotalQty() {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

function setCartQty(id, qty) {
  if (!Object.prototype.hasOwnProperty.call(cart, id)) return false;

  const nextQty = Math.max(0, Math.min(MAX_ITEM_QTY, qty));
  if (nextQty === cart[id]) return false;

  cart[id] = nextQty;
  saveCart();
  cartListeners.forEach((listener) => listener(id));
  return true;
}

function onCartChange(listener) {
  cartListeners.add(listener);
}

function formatRupiah(amount) {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

function initCategoryFilter() {
  const categoryButtons = document.querySelectorAll('.category-card');
  const productCards = document.querySelectorAll('.product-card');
  const productGrid = document.getElementById('productGrid');
  const categoryTitle = document.getElementById('menuCategoryTitle');
  if (!categoryButtons.length || !productCards.length) return;

  let activeCategory = 'reguler';
  let renderVersion = 0;
  let transitionTimer;

  function selectCategory(category, { animate = true } = {}) {
    const selectedButton = Array.from(categoryButtons).find(
      (button) => button.dataset.category === category
    );
    if (!selectedButton) return;

    const previousVisibleCards = Array.from(productCards).filter((card) => !card.hidden);
    const nextVisibleCards = Array.from(productCards).filter((card) =>
      (card.dataset.category || '').split(/\s+/).includes(category)
    );
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canAnimate = animate && !reducedMotion && productGrid;

    if (transitionTimer) {
      window.clearTimeout(transitionTimer);
      transitionTimer = undefined;
    }
    productGrid?.classList.remove('is-switching');
    productCards.forEach((card) => card.classList.remove('is-entering'));

    activeCategory = category;
    categoryButtons.forEach((button) => {
      const isCurrent = button === selectedButton;
      button.classList.toggle('is-active', isCurrent);
      button.setAttribute('aria-selected', String(isCurrent));
      button.tabIndex = isCurrent ? 0 : -1;
    });

    productGrid?.setAttribute('aria-labelledby', selectedButton.id);
    if (categoryTitle) {
      const categoryName = selectedButton.querySelector('.category-label')?.textContent.trim();
      categoryTitle.textContent = `Menu ${categoryName || category}`;
    }

    const currentRender = ++renderVersion;
    const sameCards =
      previousVisibleCards.length === nextVisibleCards.length &&
      previousVisibleCards.every((card) => nextVisibleCards.includes(card));

    function showSelectedCards(withEntrance) {
      productCards.forEach((card) => {
        const isVisible = nextVisibleCards.includes(card);
        card.hidden = !isVisible;
        card.inert = !isVisible;
      });

      if (!withEntrance) return;
      void productGrid.offsetWidth;
      nextVisibleCards.forEach((card, index) => {
        card.style.setProperty('--card-enter-delay', `${index * 65}ms`);
        card.classList.add('is-entering');
      });
    }

    productCards.forEach((card) => {
      if (!nextVisibleCards.includes(card)) card.inert = true;
    });

    if (!canAnimate) {
      showSelectedCards(false);
      return;
    }

    if (sameCards) {
      window.requestAnimationFrame(() => {
        if (currentRender === renderVersion) showSelectedCards(true);
      });
      return;
    }

    productGrid.classList.add('is-switching');
    transitionTimer = window.setTimeout(() => {
      if (currentRender !== renderVersion) return;
      productGrid.classList.remove('is-switching');
      showSelectedCards(true);
      transitionTimer = undefined;
    }, 170);
  }

  categoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.category !== activeCategory) selectCategory(btn.dataset.category);
    });

    btn.addEventListener('keydown', (event) => {
      const currentIndex = Array.from(categoryButtons).indexOf(btn);
      let nextIndex;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = (currentIndex + 1) % categoryButtons.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex = (currentIndex - 1 + categoryButtons.length) % categoryButtons.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = categoryButtons.length - 1;
      }

      if (nextIndex === undefined) return;
      event.preventDefault();
      const nextButton = categoryButtons[nextIndex];
      nextButton.focus();
      selectCategory(nextButton.dataset.category);
    });
  });

  productGrid?.addEventListener('animationend', (event) => {
    if (event.animationName === 'product-card-enter') {
      event.target.classList.remove('is-entering');
    }
  });

  selectCategory(activeCategory, { animate: false });
}

function initLocationSwitcher() {
  const locationButtons = document.querySelectorAll('.location-pill');
  const titleEl = document.getElementById('mapPlaceTitle');
  const addressEl = document.getElementById('mapPlaceAddress');
  const pickupSelect = document.getElementById('pickupLocation');
  if (!titleEl || !addressEl) return;

  const mapCard = titleEl.closest('.map-card');
  let swapTimer;

  // Tombol "Buka di Google Maps" (hanya untuk lokasi yang alamatnya publik)
  const mapsLink = document.createElement('a');
  mapsLink.className = 'map-open-link';
  mapsLink.target = '_blank';
  mapsLink.rel = 'noopener noreferrer';
  mapsLink.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg><span>Buka di Maps</span>';
  mapCard?.appendChild(mapsLink);

  function syncMapsLink(loc) {
    mapsLink.hidden = !loc.mapsUrl;
    if (loc.mapsUrl) {
      mapsLink.href = loc.mapsUrl;
      mapsLink.setAttribute('aria-label', `Buka ${loc.title} di Google Maps (tab baru)`);
    }
  }

  const initialKey =
    document.querySelector('.location-pill.is-active')?.dataset.location || 'upi';
  syncMapsLink(LOCATIONS[initialKey] || LOCATIONS.upi);

  locationButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.location;
      const loc = LOCATIONS[key];
      if (!loc) return;
      const alreadyActive = btn.classList.contains('is-active');

      locationButtons.forEach((locationButton) => {
        const isActive = locationButton === btn;
        locationButton.classList.toggle('is-active', isActive);
        locationButton.setAttribute('aria-pressed', String(isActive));
      });

      const applyText = () => {
        titleEl.textContent = loc.title;
        addressEl.textContent = loc.address;
        syncMapsLink(loc);
      };

      window.clearTimeout(swapTimer);
      if (alreadyActive || prefersReducedMotion() || !mapCard) {
        applyText();
      } else {
        // Teks lama memudar keluar, teks baru masuk
        mapCard.classList.add('is-swapping');
        swapTimer = window.setTimeout(() => {
          applyText();
          mapCard.classList.remove('is-swapping');
        }, 200);
      }

      if (pickupSelect) {
        pickupSelect.value = loc.pickupLabel;
        pickupSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });
}

function initTestimonialCarousel() {
  const viewport = document.getElementById('testimonialViewport');
  const track = document.getElementById('testimonialTrack');
  const dragProgress = document.getElementById('testimonialDragProgress');
  const dragProgressFill = document.getElementById('testimonialDragProgressFill');
  if (!viewport || !track) return;

  const slides = Array.from(track.querySelectorAll(':scope > .testimonial-card'));
  if (slides.length === 0) return;

  slides.forEach((slide, slideIndex) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `Testimoni ${slideIndex + 1} dari ${slides.length}`);
  });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const originalSet = document.createElement('div');
  originalSet.className = 'testimonial-set';
  originalSet.append(...slides);

  const duplicateSet = originalSet.cloneNode(true);
  duplicateSet.classList.add('testimonial-set--duplicate');
  duplicateSet.setAttribute('aria-hidden', 'true');

  track.replaceChildren(originalSet, duplicateSet);
  track.classList.add('is-carousel-ready');
  track.style.setProperty(
    '--marquee-distance',
    `${originalSet.getBoundingClientRect().width}px`
  );

  let dragState = null;

  function getMarqueeDistance() {
    return originalSet.getBoundingClientRect().width;
  }

  function wrapPosition(position, distance) {
    const wrapped = ((position % distance) + distance) % distance;
    return wrapped === 0 ? 0 : wrapped - distance;
  }

  function getProgress(position, distance) {
    return (((-position % distance) + distance) % distance) / distance;
  }

  function updateDragProgress(position, distance) {
    const progress = getProgress(position, distance);
    if (dragProgressFill) dragProgressFill.style.width = `${progress * 100}%`;
    dragProgress?.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
  }

  function finishDrag(event) {
    if (!dragState || (event && event.pointerId !== dragState.pointerId)) return;

    const finishedDrag = dragState;
    dragState = null;
    viewport.classList.remove('is-dragging');
    if (dragProgress) dragProgress.hidden = true;

    const progress = getProgress(finishedDrag.currentPosition, finishedDrag.distance);
    track.style.animationName = 'none';
    track.style.transform = `translate3d(${finishedDrag.currentPosition}px, 0, 0)`;
    track.offsetWidth;
    track.style.animationDelay = `-${progress * finishedDrag.duration}ms`;
    track.style.transform = '';
    track.style.animationName = '';
  }

  viewport.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;

    const distance = getMarqueeDistance();
    if (distance <= 0) return;

    const transform = window.getComputedStyle(track).transform;
    const values = transform === 'none'
      ? []
      : transform.slice(transform.indexOf('(') + 1, -1).split(',').map(Number);
    const currentPosition = transform.startsWith('matrix3d(')
      ? values[12] || 0
      : values[4] || 0;
    const durationText = window.getComputedStyle(track).animationDuration;
    const durationValue = parseFloat(durationText) || 52;
    const duration = durationText.endsWith('ms')
      ? durationValue
      : durationValue * 1000;

    dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startPosition: currentPosition,
      currentPosition,
      distance,
      duration,
    };

    track.style.animationName = 'none';
    track.style.transform = `translate3d(${currentPosition}px, 0, 0)`;
    viewport.classList.add('is-dragging');
    if (dragProgress) dragProgress.hidden = false;
    updateDragProgress(currentPosition, distance);
    viewport.setPointerCapture(event.pointerId);
    if (event.pointerType === 'mouse') event.preventDefault();
  });

  viewport.addEventListener('pointermove', (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;

    dragState.currentPosition = wrapPosition(
      dragState.startPosition + event.clientX - dragState.startX,
      dragState.distance
    );
    track.style.transform = `translate3d(${dragState.currentPosition}px, 0, 0)`;
    updateDragProgress(dragState.currentPosition, dragState.distance);
  });

  viewport.addEventListener('pointerup', finishDrag);
  viewport.addEventListener('pointercancel', finishDrag);
  viewport.addEventListener('lostpointercapture', finishDrag);

  window.addEventListener('resize', () => {
    window.requestAnimationFrame(() => {
      track.style.setProperty(
        '--marquee-distance',
        `${originalSet.getBoundingClientRect().width}px`
      );
    });
  });
}

function initScrollReveal() {
  const revealSelectors = [
    '.hero-content',
    '.hero-deco',
    '.hero-motto',
    '.about-copy',
    '.about-media',
    '.menu-heading',
    '.category-card',
    '.nays-choice-title',
    '.product-card',
    '.menu-footer-caption',
    '.order-steps-intro',
    '.order-center-visual',
    '.step-pill',
    '.location-info',
    '.map-card',
    '.footer-brand',
    '.footer-socials',
  ];
  const revealElements = document.querySelectorAll(
    [...revealSelectors, '[data-reveal]'].join(',')
  );

  if (
    !('IntersectionObserver' in window) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        currentObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: window.matchMedia('(max-width: 600px)').matches
        ? '0px 0px 120px 0px'
        : '0px 0px -36px 0px',
    }
  );

  revealElements.forEach((element) => {
    const siblingReveals = Array.from(element.parentElement.children).filter(
      (sibling) => sibling.matches(revealSelectors.join(',')) || sibling.hasAttribute('data-reveal')
    );
    const siblingIndex = Math.max(0, siblingReveals.indexOf(element));
    element.style.setProperty('--reveal-delay', `${Math.min(siblingIndex, 4) * 75}ms`);
    element.classList.add('has-scroll-reveal', 'is-reveal-pending');
    observer.observe(element);
  });
}

function initPreOrderModal() {
  const modal = document.getElementById('orderModal');
  const modalItemsEl = document.getElementById('modalItems');
  const modalTotalEl = document.getElementById('modalTotal');
  const cartBadge = document.getElementById('cartBadge');
  const pickupSelect = document.getElementById('pickupLocation');
  const customerInput = document.getElementById('customerName');
  const copyBtn = document.getElementById('copyOrderBtn');
  const sendWaBtn = document.getElementById('sendWaBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');

  function updateBadge() {
    if (!cartBadge) return;
    const totalQty = getCartTotalQty();
    cartBadge.textContent = String(totalQty);
    cartBadge.hidden = totalQty === 0;
  }

  updateBadge();
  onCartChange(updateBadge);

  if (!modal || !modalItemsEl || !modalTotalEl) return null;

  let previouslyFocusedElement = null;

  function buildOrderMessage() {
    const chosen = MENU_ITEMS.filter((item) => cart[item.id] > 0);
    const total = chosen.reduce((sum, item) => sum + item.price * cart[item.id], 0);
    const customer = (customerInput?.value || '').trim() || '-';
    const pickup = pickupSelect?.value || 'UPI, Setiabudi';

    if (chosen.length === 0) {
      return `Halo Nay’s Treats! Saya ${customer} mau tanya info pre-order dimsum (ambil di ${pickup}).`;
    }

    const lines = chosen.map(
      (item) => `- ${item.name} x${cart[item.id]} (${formatRupiah(item.price * cart[item.id])})`
    );

    return [
      'Halo Nay’s Treats! Saya mau pre-order:',
      ...lines,
      `Total: ${formatRupiah(total)}`,
      `Titik ambil: ${pickup}`,
      `Nama: ${customer}`,
    ].join('\n');
  }

  const rowEls = new Map();
  let displayedTotal = 0;
  let totalFrame = 0;
  let totalSettleTimer;

  // Petunjuk saat keranjang masih kosong
  const emptyHint = document.createElement('p');
  emptyHint.className = 'modal-empty-hint';
  emptyHint.innerHTML =
    '<span aria-hidden="true">🥟</span> Belum ada menu dipilih. Tekan <strong>+</strong> untuk mulai meracik pesananmu!';
  modalItemsEl.before(emptyHint);

  // Total "berhitung" naik/turun menuju angka baru
  function animateTotal(target) {
    window.cancelAnimationFrame(totalFrame);
    window.clearTimeout(totalSettleTimer);
    const start = displayedTotal;

    if (modal.hidden || start === target || prefersReducedMotion()) {
      displayedTotal = target;
      modalTotalEl.textContent = formatRupiah(target);
      return;
    }

    restartAnimation(modalTotalEl, 'is-ticking');
    const startTime = performance.now();
    const duration = 380;

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - (1 - t) ** 3;
      displayedTotal = Math.round((start + (target - start) * eased) / 100) * 100;
      if (t === 1) displayedTotal = target;
      modalTotalEl.textContent = formatRupiah(displayedTotal);
      if (t < 1) totalFrame = window.requestAnimationFrame(step);
    };
    totalFrame = window.requestAnimationFrame(step);

    // Jaga-jaga bila requestAnimationFrame tertahan (tab di background): angka akhir tetap benar.
    totalSettleTimer = window.setTimeout(() => {
      window.cancelAnimationFrame(totalFrame);
      displayedTotal = target;
      modalTotalEl.textContent = formatRupiah(target);
    }, duration + 80);
  }

  function updateSummary() {
    const total = MENU_ITEMS.reduce(
      (sum, item) => sum + item.price * cart[item.id],
      0
    );
    animateTotal(total);
    rowEls.forEach((row, id) => row.classList.toggle('has-qty', cart[id] > 0));
    if (emptyHint) emptyHint.hidden = total > 0;

    const encoded = encodeURIComponent(buildOrderMessage());
    const baseWaUrl = WHATSAPP_NUMBER
      ? `https://wa.me/${WHATSAPP_NUMBER}`
      : 'https://wa.me/';
    if (sendWaBtn) {
      sendWaBtn.href = `${baseWaUrl}?text=${encoded}`;
    }
  }

  onCartChange(updateSummary);

  function renderModalItems() {
    modalItemsEl.innerHTML = '';
    rowEls.clear();

    MENU_ITEMS.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'modal-item-row';
      rowEls.set(item.id, row);

      const info = document.createElement('div');
      info.className = 'modal-item-info';
      const title = document.createElement('div');
      title.className = 'modal-item-name';
      title.textContent = item.name;

      const price = document.createElement('div');
      price.className = 'modal-item-price';
      price.textContent = formatRupiah(item.price);

      info.append(title, price);

      const controls = document.createElement('div');
      controls.className = 'qty-controls';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'qty-btn';
      minusBtn.textContent = '−';
      minusBtn.setAttribute('aria-label', `Kurangi ${item.name}`);

      const qtyText = document.createElement('span');
      qtyText.className = 'qty-value';
      qtyText.textContent = String(cart[item.id]);
      qtyText.setAttribute('aria-live', 'polite');
      qtyText.setAttribute('aria-atomic', 'true');

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'qty-btn';
      plusBtn.textContent = '+';
      plusBtn.setAttribute('aria-label', `Tambah ${item.name}`);

      minusBtn.addEventListener('click', () => {
        if (setCartQty(item.id, cart[item.id] - 1)) {
          qtyText.textContent = String(cart[item.id]);
          restartAnimation(qtyText, 'is-popping');
        }
      });

      plusBtn.addEventListener('click', () => {
        if (setCartQty(item.id, cart[item.id] + 1)) {
          qtyText.textContent = String(cart[item.id]);
          restartAnimation(qtyText, 'is-popping');
        }
      });

      controls.append(minusBtn, qtyText, plusBtn);
      row.append(info, controls);
      modalItemsEl.appendChild(row);
    });

    updateSummary();
  }

  function openModal() {
    if (modal.hidden) {
      previouslyFocusedElement = document.activeElement;
    }
    renderModalItems();
    document.dispatchEvent(new CustomEvent('ordermodal:open'));
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeModalBtn?.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    previouslyFocusedElement?.focus();
  }

  document.getElementById('openOrderBtn')?.addEventListener('click', openModal);
  document.getElementById('heroOrderBtn')?.addEventListener('click', openModal);
  document.getElementById('footerWaLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  });
  closeModalBtn?.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  modal.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;

    const focusableElements = modal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  });

  pickupSelect?.addEventListener('change', updateSummary);
  customerInput?.addEventListener('input', updateSummary);

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildOrderMessage());
      const originalText = copyBtn.textContent;
      copyBtn.textContent = 'Tersalin!';
      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 1800);
    } catch {
      // Fallback jika clipboard API dibatasi browser
      window.prompt('Salin format pesanan di bawah ini:', buildOrderMessage());
    }
  });

  return { open: openModal };
}

/**
 * Header ikut turun saat halaman di-scroll: bersembunyi ketika scroll ke bawah,
 * muncul lagi ketika scroll ke atas, supaya navbar & keranjang tetap terjangkau.
 */
function initFloatingHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return { reveal() {} };

  let lastScrollY = window.scrollY;
  let holdVisibleUntil = 0;
  let ticking = false;

  function update() {
    ticking = false;
    const scrollY = window.scrollY;
    const delta = scrollY - lastScrollY;
    const floating = scrollY > 4;
    const pastHeader = scrollY > header.offsetHeight + 40;

    header.classList.toggle('is-floating', floating);

    if (!pastHeader || performance.now() < holdVisibleUntil) {
      header.classList.remove('is-tucked');
    } else if (delta > 6) {
      header.classList.add('is-tucked');
    } else if (delta < -6) {
      header.classList.remove('is-tucked');
    }

    if (Math.abs(delta) > 6 || !pastHeader) lastScrollY = scrollY;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    },
    { passive: true }
  );

  // Fokus keyboard ke navbar/keranjang selalu memunculkan header.
  header.addEventListener('focusin', () => header.classList.remove('is-tucked'));

  update();

  return {
    reveal(holdMs = 1600) {
      holdVisibleUntil = performance.now() + holdMs;
      header.classList.remove('is-tucked');
    },
  };
}

function initNavHighlight() {
  const links = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const entries = links
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter(({ section }) => section);
  if (!entries.length) return;

  // Urutkan sesuai posisi di halaman (urutan link navbar berbeda dengan urutan section).
  entries.sort((a, b) =>
    a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  );

  let ticking = false;

  function update() {
    ticking = false;
    const marker = window.innerHeight * 0.4;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

    let current = null;
    entries.forEach((entry) => {
      if (entry.section.getBoundingClientRect().top <= marker) current = entry;
    });
    if (atBottom) current = entries[entries.length - 1];

    entries.forEach(({ link }) => {
      const isCurrent = current?.link === link;
      link.classList.toggle('is-current', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();
}

function initAddToCartFeedback({ modalApi, headerApi }) {
  const cartButton = document.getElementById('openOrderBtn');
  const cartBadge = document.getElementById('cartBadge');
  const productCards = Array.from(document.querySelectorAll('.product-card[data-id]'));
  if (!productCards.length) return;

  // --- Penanda jumlah di tiap kartu produk ---
  const chips = new Map();
  productCards.forEach((card) => {
    const chip = document.createElement('span');
    chip.className = 'product-qty-chip';
    chip.hidden = true;
    chip.innerHTML = '<span aria-hidden="true"></span><span class="sr-only"></span>';
    card.appendChild(chip);
    chips.set(card.dataset.id, chip);
  });

  function renderChip(id, { pop = false } = {}) {
    const chip = chips.get(id);
    if (!chip) return;
    const qty = cart[id] || 0;
    chip.hidden = qty === 0;
    chip.firstElementChild.textContent = `×${qty}`;
    chip.lastElementChild.textContent = `${qty} di pesanan`;
    if (pop && qty > 0) restartAnimation(chip, 'is-popping');
  }

  chips.forEach((_, id) => renderChip(id));
  onCartChange((id) => renderChip(id, { pop: true }));

  // --- Toast konfirmasi ---
  const toast = document.createElement('div');
  toast.className = 'cart-toast';
  toast.hidden = true;
  toast.innerHTML = `
    <img class="cart-toast-thumb" alt="" />
    <p class="cart-toast-text" role="status" aria-live="polite"></p>
    <button type="button" class="cart-toast-action">Lihat pesanan</button>
  `;
  document.body.appendChild(toast);

  const toastThumb = toast.querySelector('.cart-toast-thumb');
  const toastText = toast.querySelector('.cart-toast-text');
  const toastAction = toast.querySelector('.cart-toast-action');
  let toastTimer;
  let toastPaused = false;

  function hideToast() {
    window.clearTimeout(toastTimer);
    toast.classList.remove('is-visible');
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 260);
  }

  function scheduleHide() {
    window.clearTimeout(toastTimer);
    if (!toastPaused) toastTimer = window.setTimeout(hideToast, 3200);
  }

  function showToast(message, imgSrc) {
    window.clearTimeout(toastTimer);
    toastText.textContent = message;
    if (imgSrc) toastThumb.src = imgSrc;
    toastThumb.hidden = !imgSrc;
    toast.hidden = false;
    void toast.offsetWidth;
    toast.classList.add('is-visible');
    scheduleHide();
  }

  toast.addEventListener('pointerenter', () => {
    toastPaused = true;
    window.clearTimeout(toastTimer);
  });
  toast.addEventListener('pointerleave', () => {
    toastPaused = false;
    scheduleHide();
  });
  toast.addEventListener('focusin', () => {
    toastPaused = true;
    window.clearTimeout(toastTimer);
  });
  toast.addEventListener('focusout', () => {
    toastPaused = false;
    scheduleHide();
  });
  toastAction.addEventListener('click', () => modalApi?.open());
  document.addEventListener('ordermodal:open', () => {
    toastPaused = false;
    if (!toast.hidden) hideToast();
  });

  // --- Animasi terbang ke keranjang ---
  function bumpCart() {
    if (cartButton) restartAnimation(cartButton, 'is-bumping');
    if (cartBadge && !cartBadge.hidden) restartAnimation(cartBadge, 'is-bumping');
  }

  function flyToCart(sourceImg) {
    if (!cartButton || !sourceImg || prefersReducedMotion() || !Element.prototype.animate) {
      bumpCart();
      return;
    }

    const header = cartButton.closest('.site-header');
    const headerOffsetY = header
      ? new DOMMatrixReadOnly(window.getComputedStyle(header).transform).m42
      : 0;
    const from = sourceImg.getBoundingClientRect();
    const to = cartButton.getBoundingClientRect();
    const size = Math.min(from.width, from.height, 120);
    const startX = from.left + from.width / 2 - size / 2;
    const startY = from.top + from.height / 2 - size / 2;
    const dx = to.left + to.width / 2 - (startX + size / 2);
    const dy = to.top - headerOffsetY + to.height / 2 - (startY + size / 2);

    // Wrapper bergerak horizontal (linear), gambar bergerak vertikal (ease-in) → lintasan melengkung.
    const flyer = document.createElement('div');
    flyer.className = 'cart-flyer';
    flyer.style.cssText = `left:${startX}px;top:${startY}px;width:${size}px;height:${size}px;`;
    const img = document.createElement('img');
    img.src = sourceImg.currentSrc || sourceImg.src;
    img.alt = '';
    flyer.appendChild(img);
    document.body.appendChild(flyer);

    const duration = 720;
    flyer.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }],
      { duration, easing: 'cubic-bezier(0.3, 0, 0.6, 1)', fill: 'forwards' }
    );
    const flight = img.animate(
      [
        { transform: 'translateY(0) scale(1) rotate(0deg)', opacity: 1 },
        { transform: `translateY(${dy}px) scale(0.22) rotate(200deg)`, opacity: 0.85 },
      ],
      { duration, easing: 'cubic-bezier(0.55, -0.45, 0.75, 0.75)', fill: 'forwards' }
    );

    flight.onfinish = () => {
      flyer.remove();
      bumpCart();
    };
  }

  document.querySelectorAll('.product-add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const id = card?.dataset.id;
      const item = MENU_ITEMS.find((menuItem) => menuItem.id === id);
      if (!item) return;

      const productImg = card.querySelector('.product-img');
      const imgSrc = productImg?.currentSrc || productImg?.src;

      if (!setCartQty(id, cart[id] + 1)) {
        showToast(`Maksimal ${MAX_ITEM_QTY} porsi untuk ${item.name}`, imgSrc);
        return;
      }

      headerApi?.reveal();
      flyToCart(productImg);
      showToast(`${item.name} ditambahkan ke pesanan`, imgSrc);
    });
  });
}

function initOrderSteps({ modalApi }) {
  const steps = Array.from(document.querySelectorAll('.order-steps-list .step-pill'));
  const categoryList = document.querySelector('.category-list');
  const productGrid = document.getElementById('productGrid');
  if (steps.length < 3) return;

  const actions = [
    {
      label: 'Lihat kategori menu',
      run: () => scrollToAndHighlight(categoryList, categoryList),
    },
    {
      label: 'Lihat daftar menu',
      run: () => scrollToAndHighlight(productGrid, productGrid),
    },
    {
      label: 'Buka form pre-order',
      run: () => modalApi?.open(),
    },
  ];

  steps.forEach((step, index) => {
    const action = actions[index];
    if (!action) return;

    // Bungkus isi langkah dengan tombol agar bisa diklik & diakses keyboard.
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'step-pill-btn';
    button.setAttribute('aria-describedby', `step-hint-${index}`);
    button.append(...step.childNodes);

    const hint = document.createElement('span');
    hint.className = 'sr-only';
    hint.id = `step-hint-${index}`;
    hint.textContent = action.label;

    step.append(button, hint);
    step.classList.add('is-interactive');
    button.addEventListener('click', action.run);
  });
}

function scrollToAndHighlight(scrollTarget, highlightTarget) {
  if (!scrollTarget) return;

  const reducedMotion = prefersReducedMotion();
  scrollTarget.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  if (!highlightTarget) return;

  let started = false;
  const highlight = () => {
    if (started) return;
    started = true;
    window.clearTimeout(highlightTarget.attentionTimer);
    highlightTarget.classList.remove('is-attention');
    void highlightTarget.offsetWidth;
    highlightTarget.classList.add('is-attention');
    highlightTarget.attentionTimer = window.setTimeout(
      () => highlightTarget.classList.remove('is-attention'),
      1800
    );
  };

  if (reducedMotion) {
    highlight();
    return;
  }

  if ('onscrollend' in window) {
    window.addEventListener('scrollend', highlight, { once: true });
  }
  window.setTimeout(highlight, 900);
}

function canUseHoverEffects() {
  return (
    !prefersReducedMotion() && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
}

/** Steamer di hero bergeser pelan mengikuti kursor (parallax). */
function initHeroParallax() {
  const hero = document.querySelector('.hero');
  if (!hero || !canUseHoverEffects()) return;

  let frame = 0;
  let px = 0;
  let py = 0;

  const apply = () => {
    frame = 0;
    hero.style.setProperty('--hero-px', px.toFixed(3));
    hero.style.setProperty('--hero-py', py.toFixed(3));
  };
  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(apply);
  };

  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    px = (event.clientX - rect.left) / rect.width - 0.5;
    py = (event.clientY - rect.top) / rect.height - 0.5;
    schedule();
  });
  hero.addEventListener('pointerleave', () => {
    px = 0;
    py = 0;
    schedule();
  });
}

/** Kartu produk miring 3D mengikuti posisi kursor, dengan kilau cahaya. */
function initProductTilt() {
  if (!canUseHoverEffects()) return;

  document.querySelectorAll('.product-card').forEach((card) => {
    let frame = 0;
    let x = 0.5;
    let y = 0.5;

    const apply = () => {
      frame = 0;
      card.style.setProperty('--tilt-x', `${((0.5 - y) * 12).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${((x - 0.5) * 14).toFixed(2)}deg`);
      card.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`);
    };

    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      card.classList.add('is-tilting');
      if (!frame) frame = window.requestAnimationFrame(apply);
    });

    card.addEventListener('pointerleave', () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      card.classList.remove('is-tilting');
      ['--tilt-x', '--tilt-y', '--glare-x', '--glare-y'].forEach((prop) =>
        card.style.removeProperty(prop)
      );
    });
  });
}

function restartAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);

  const onEnd = (event) => {
    if (event.target !== element) return;
    element.classList.remove(className);
    element.removeEventListener('animationend', onEnd);
  };
  element.addEventListener('animationend', onEnd);
}

document.addEventListener('DOMContentLoaded', () => {
  initCategoryFilter();
  initLocationSwitcher();
  initTestimonialCarousel();
  initScrollReveal();
  const headerApi = initFloatingHeader();
  const modalApi = initPreOrderModal();
  initNavHighlight();
  initAddToCartFeedback({ modalApi, headerApi });
  initOrderSteps({ modalApi });
  initHeroParallax();
  initProductTilt();
});
