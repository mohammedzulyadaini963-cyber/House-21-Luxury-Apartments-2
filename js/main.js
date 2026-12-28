/* ==========================================================
   EDIT THESE DETAILS once you have them from House 21.
   whatsapp: digits only with country code, e.g. '2348012345678'
   ========================================================== */
const SHOP = {
  name: 'House 21 Luxury Apartments',
  whatsapp: ''
};

/* ==========================================================
   SAMPLE MODE: shows the sample banner + offer section.
   enabled:  set to false when the site goes live
   by:       your name
   whatsapp: YOUR WhatsApp number (digits, with country code),
             so the owners can message you from the sample
   ========================================================== */
const DEMO = {
  enabled: true,
  by: 'Mohammed Zulyadaini',
  whatsapp: ''
};

(() => {
  const naira = n => '₦' + n.toLocaleString('en-NG');
  const waLink = text => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ---- Sample mode ---- */
  if (!DEMO.enabled) {
    document.querySelectorAll('[data-demo]').forEach(el => el.remove());
  } else {
    document.querySelectorAll('[data-demo-by]').forEach(el => { el.textContent = DEMO.by; });
    if (DEMO.whatsapp) {
      document.querySelectorAll('[data-demo-wa]').forEach(el => {
        el.href = `https://wa.me/${DEMO.whatsapp}?text=` + encodeURIComponent(`Hello ${DEMO.by}, I saw the sample page for ${SHOP.name} and I’m interested.`);
        el.target = '_blank'; el.rel = 'noopener';
      });
      document.querySelectorAll('[data-demo-cta]').forEach(el => { el.hidden = false; });
    }
  }

  /* ---- WhatsApp buttons ---- */
  const defaultMsg = `Hello ${SHOP.name}, I’d like to book an apartment.`;
  document.querySelectorAll('[data-wa]').forEach(el => {
    el.href = waLink(el.dataset.msg || defaultMsg);
    el.target = '_blank'; el.rel = 'noopener';
  });

  /* ---- Mobile menu ---- */
  const menuBtn = document.getElementById('menu-btn');
  const nav = document.getElementById('nav');
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---- Booking form + live estimate ---- */
  const form = document.getElementById('book-form');
  const note = document.getElementById('form-note');
  const estimate = document.getElementById('estimate');
  const houseSel = document.getElementById('house-select');
  const checkin = document.getElementById('checkin');
  const checkout = document.getElementById('checkout');

  const prices = {};
  document.querySelectorAll('.house[data-house]').forEach(h => {
    prices[h.dataset.house] = h.dataset.price ? Number(h.dataset.price) : null;
  });

  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const today = new Date();
  checkin.min = iso(today);
  checkout.min = iso(today);

  const nightsBetween = () => {
    if (!checkin.value || !checkout.value) return 0;
    const n = Math.round((new Date(checkout.value) - new Date(checkin.value)) / 86400000);
    return n > 0 ? n : 0;
  };

  const updateEstimate = () => {
    if (checkin.value) {
      const next = new Date(checkin.value); next.setDate(next.getDate() + 1);
      checkout.min = iso(next);
      if (checkout.value && checkout.value < checkout.min) checkout.value = '';
    }
    const nights = nightsBetween();
    const price = prices[houseSel.value];
    if (!nights) { estimate.textContent = 'Choose your dates to see an estimate.'; return; }
    if (price) {
      estimate.textContent = `${nights} night${nights > 1 ? 's' : ''} × ${naira(price)} = ${naira(nights * price)} (estimate. We confirm the final price on WhatsApp).`;
    } else {
      estimate.textContent = `${nights} night${nights > 1 ? 's' : ''}. We’ll confirm the price on WhatsApp.`;
    }
  };
  [houseSel, checkin, checkout].forEach(el => el.addEventListener('change', updateEstimate));

  // "Book this apartment" buttons preselect that apartment
  document.querySelectorAll('.house').forEach(h => {
    const btn = h.querySelector('.btn');
    if (btn) btn.addEventListener('click', () => {
      const opt = [...houseSel.options].find(o => o.value === h.dataset.house);
      if (opt) { houseSel.value = opt.value; updateEstimate(); }
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get('name') || '').trim();
    const nights = nightsBetween();
    form.querySelectorAll('input, select').forEach(f => f.classList.remove('invalid'));

    if (!name || !nights) {
      if (!name) form.elements.name.classList.add('invalid');
      if (!nights) { checkin.classList.add('invalid'); checkout.classList.add('invalid'); }
      note.textContent = 'Please add your name and choose check-in and check-out dates.';
      return;
    }
    const fmt = v => new Date(v + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const price = prices[data.get('house')];
    const total = price ? ` Estimated total: ${naira(nights * price)}.` : '';
    const msg = `Hello ${SHOP.name}, my name is ${name}. I’d like to book the ${data.get('house')} from ${fmt(data.get('checkin'))} to ${fmt(data.get('checkout'))} (${nights} night${nights > 1 ? 's' : ''}) for ${data.get('guests')}.${total} Is it available? Thank you!`;

    const url = waLink(msg);
    note.textContent = 'Opening WhatsApp… ';
    const again = document.createElement('a');
    again.href = url; again.target = '_blank'; again.rel = 'noopener';
    again.textContent = 'Tap here if nothing opens.';
    note.appendChild(again);
    window.open(url, '_blank', 'noopener');
  });

  /* ---- Gallery lightbox ---- */
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const shots = [...document.querySelectorAll('.shot img')];
  let idx = 0;
  const show = i => {
    idx = (i + shots.length) % shots.length;
    lbImg.src = shots[idx].currentSrc || shots[idx].src;
    lbImg.alt = shots[idx].alt;
  };
  document.querySelectorAll('.shot').forEach((b, i) => b.addEventListener('click', () => { show(i); lb.showModal(); }));
  document.getElementById('lb-close').addEventListener('click', () => lb.close());
  document.getElementById('lb-prev').addEventListener('click', () => show(idx - 1));
  document.getElementById('lb-next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  /* ---- Gentle reveal on scroll ---- */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('is-visible'));
  }
})();
