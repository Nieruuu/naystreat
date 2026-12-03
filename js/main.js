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
  },
  house: {
    title: 'Nay’s House (Pre-Order Pickup)',
    address:
      'Area Setiabudi – Isola, Kec. Sukasari, Kota Bandung (alamat lengkap dikirim setelah konfirmasi pre-order)',
    pickupLabel: 'Nay’s House',
  },
};

const cart = Object.fromEntries(MENU_ITEMS.map(({ id }) => [id, 0]));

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

  locationButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.location;
      const loc = LOCATIONS[key];
      if (!loc) return;

      locationButtons.forEach((locationButton) => {
        const isActive = locationButton === btn;
        locationButton.classList.toggle('is-active', isActive);
        locationButton.setAttribute('aria-pressed', String(isActive));
      });

      titleEl.textContent = loc.title;
      addressEl.textContent = loc.address;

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

  if (!modal || !modalItemsEl || !modalTotalEl) return;

  let previouslyFocusedElement = null;

  function updateBadge() {
    const totalQty = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
    if (!cartBadge) return;
    cartBadge.textContent = String(totalQty);
    cartBadge.hidden = totalQty === 0;
  }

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

  function updateSummary() {
    const total = MENU_ITEMS.reduce(
      (sum, item) => sum + item.price * cart[item.id],
      0
    );
    modalTotalEl.textContent = formatRupiah(total);

    const encoded = encodeURIComponent(buildOrderMessage());
    const baseWaUrl = WHATSAPP_NUMBER
      ? `https://wa.me/${WHATSAPP_NUMBER}`
      : 'https://wa.me/';
    if (sendWaBtn) {
      sendWaBtn.href = `${baseWaUrl}?text=${encoded}`;
    }

    updateBadge();
  }

  function renderModalItems() {
    modalItemsEl.innerHTML = '';

    MENU_ITEMS.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'modal-item-row';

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
        if (cart[item.id] > 0) {
          cart[item.id] -= 1;
          qtyText.textContent = String(cart[item.id]);
          updateSummary();
        }
      });

      plusBtn.addEventListener('click', () => {
        cart[item.id] += 1;
        qtyText.textContent = String(cart[item.id]);
        updateSummary();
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

  document.querySelectorAll('.product-add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const id = card?.dataset.id;
      if (id && Object.prototype.hasOwnProperty.call(cart, id)) {
        cart[id] += 1;
      }
      openModal();
    });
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
}

document.addEventListener('DOMContentLoaded', () => {
  initCategoryFilter();
  initLocationSwitcher();
  initTestimonialCarousel();
  initScrollReveal();
  initPreOrderModal();
});
