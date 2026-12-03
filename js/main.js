/**
 * Nay's Treats Landing Page Interactions
 */

// Isi dengan nomor WhatsApp aktif (format internasional tanpa "+", misal: "6281234567890")
const WHATSAPP_NUMBER = '6285810111375';

const MENU_ITEMS = [
  { id: 'cake-mini', name: 'Dimsum Cake Mini', price: 55000 },
  { id: 'mentai-4', name: 'Dimsum Mentai 4pcs', price: 10000 },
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

function initMobileNav() {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (!navToggle || !navLinks) return;

  function setMenuOpen(isOpen) {
    navLinks.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute(
      'aria-label',
      isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'
    );
  }

  navToggle.addEventListener('click', () => {
    setMenuOpen(!navLinks.classList.contains('is-open'));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      setMenuOpen(false);
    });
  });
}

function initCategoryFilter() {
  const categoryButtons = document.querySelectorAll('.category-card');
  const productCards = document.querySelectorAll('.product-card');
  let activeCategory = null;

  categoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.category;
      activeCategory = activeCategory === selected ? null : selected;

      categoryButtons.forEach((item) => {
        const isCurrent = item.dataset.category === activeCategory;
        item.classList.toggle('is-active', isCurrent);
        item.setAttribute('aria-pressed', String(isCurrent));
      });

      productCards.forEach((card) => {
        if (!activeCategory) {
          card.classList.remove('is-dimmed');
          return;
        }
        const categories = (card.dataset.category || '').split(/\s+/);
        card.classList.toggle('is-dimmed', !categories.includes(activeCategory));
      });
    });
  });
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
  const carousel = viewport?.closest('.testimonials-shell') || viewport;
  const track = document.getElementById('testimonialTrack');
  const currentEl = document.getElementById('testimonialCurrent');
  const totalEl = document.getElementById('testimonialTotal');
  const countEl = document.getElementById('testimonialCount');
  const previousBtn = document.getElementById('testimonialPrev');
  const nextBtn = document.getElementById('testimonialNext');
  const pauseBtn = document.getElementById('testimonialPause');

  if (!viewport || !track) return;

  const slides = Array.from(track.querySelectorAll('.testimonial-card'));
  if (slides.length === 0) return;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  let activeIndex = 0;
  let manuallyPaused = prefersReducedMotion;
  let isHovered = false;
  let isFocused = false;
  let timer = null;

  function updateSlide(index) {
    activeIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${activeIndex * 100}%)`;

    slides.forEach((slide, slideIndex) => {
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `Testimoni ${slideIndex + 1} dari ${slides.length}`);
      slide.setAttribute('aria-hidden', String(slideIndex !== activeIndex));
    });

    if (currentEl) currentEl.textContent = String(activeIndex + 1).padStart(2, '0');
    if (totalEl) totalEl.textContent = String(slides.length).padStart(2, '0');
    countEl?.setAttribute('aria-label', `Testimoni ${activeIndex + 1} dari ${slides.length}`);
  }

  function resetTimer() {
    window.clearInterval(timer);
    timer = null;

    if (
      prefersReducedMotion ||
      manuallyPaused ||
      isHovered ||
      isFocused ||
      document.hidden ||
      slides.length < 2
    ) {
      return;
    }

    timer = window.setInterval(() => updateSlide(activeIndex + 1), 5600);
  }

  updateSlide(0);
  if (pauseBtn) {
    pauseBtn.hidden = prefersReducedMotion || slides.length < 2;
    pauseBtn.addEventListener('click', () => {
      manuallyPaused = !manuallyPaused;
      pauseBtn.textContent = manuallyPaused ? 'Putar' : 'Jeda';
      pauseBtn.setAttribute(
        'aria-label',
        manuallyPaused ? 'Putar otomatis carousel testimoni' : 'Jeda carousel testimoni'
      );
      resetTimer();
    });
  }

  previousBtn?.addEventListener('click', () => {
    updateSlide(activeIndex - 1);
    resetTimer();
  });

  nextBtn?.addEventListener('click', () => {
    updateSlide(activeIndex + 1);
    resetTimer();
  });

  viewport.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      updateSlide(activeIndex - 1);
      resetTimer();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      updateSlide(activeIndex + 1);
      resetTimer();
    }
  });

  carousel.addEventListener('pointerenter', () => {
    isHovered = true;
    resetTimer();
  });
  carousel.addEventListener('pointerleave', () => {
    isHovered = false;
    resetTimer();
  });
  carousel.addEventListener('focusin', () => {
    isFocused = true;
    resetTimer();
  });
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      isFocused = false;
      resetTimer();
    }
  });
  document.addEventListener('visibilitychange', resetTimer);

  resetTimer();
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
    { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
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
  initMobileNav();
  initCategoryFilter();
  initLocationSwitcher();
  initTestimonialCarousel();
  initScrollReveal();
  initPreOrderModal();
});
