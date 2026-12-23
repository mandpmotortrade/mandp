// Supabase integration for contact form
const SUPABASE_URL = 'https://ikbygpiijppmynbpnqat.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_S4HdinvGCqaVEUkp45VqlQ_UZkLUGA6';

async function submitToSupabase(formData) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/vehicle_inquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        name: formData.name,
        phone: formData.phone,
        vehicle_type: formData.type,
        vehicle: formData.vehicle,
        details: formData.details,
        created_at: new Date().toISOString()
      })
    });

    if (!response.ok) {
      throw new Error('Failed to submit form');
    }

    return { success: true };
  } catch (error) {
    console.error('Supabase error:', error);
    return { success: false, error: error.message };
  }
}

// Site settings (WhatsApp number, phone, etc.) managed from admin
window.SITE_SETTINGS = {
  whatsapp_number: '27000000000',
  phone_number: '+27 00 000 0000',
  phone_number_2: '',
  business_name: 'M&P Motor Trade'
};

async function loadSiteSettings() {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/site_settings?select=key,value`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });
    if (!response.ok) return;
    const rows = await response.json();
    rows.forEach(r => { window.SITE_SETTINGS[r.key] = r.value; });
    applySiteSettings();
  } catch (e) {
    console.error('Settings load error:', e);
  }
}

function waNumber() {
  return (window.SITE_SETTINGS.whatsapp_number || '27000000000').replace(/\D/g, '');
}

function applySiteSettings() {
  const wa = waNumber();
  const s = window.SITE_SETTINGS;

  document.querySelectorAll('a[href*="wa.me"]').forEach(a => {
    const text = a.href.includes('text=') ? a.href.split('text=')[1] : '';
    a.href = `https://wa.me/${wa}${text ? '?text=' + text : ''}`;
  });

  // Phone numbers: elements marked data-phone-role="primary"/"secondary"
  document.querySelectorAll('[data-phone-role]').forEach(el => {
    const isSecond = el.getAttribute('data-phone-role') === 'secondary';
    const num = isSecond ? (s.phone_number_2 || '') : (s.phone_number || '');
    if (!num) { el.style.display = 'none'; return; }
    const a = el.tagName === 'A' ? el : el.closest('a');
    if (a) a.href = `tel:${num.replace(/[^\d+]/g, '')}`;
    const span = el.classList.contains('phone-num') ? el : el.querySelector('.phone-num');
    if (span) span.textContent = num;
  });
}

document.addEventListener('DOMContentLoaded', loadSiteSettings);

// Back to top button
(function () {
  const btn = document.createElement('button');
  btn.className = 'to-top';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '↑';
  document.body.appendChild(btn);
  const onScroll = () => btn.classList.toggle('show', window.scrollY > 600);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

// Highlight current page in nav
(function () {
  const page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = (a.getAttribute('href') || '').replace('.html', '');
    if (href && href === page) a.classList.add('active');
  });
})();

// Form submission handler
const sellForm = document.getElementById('sellForm');
if (sellForm) sellForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const formMsg = document.getElementById('formMsg');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Disable button and show loading
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  formMsg.textContent = '';

  const formData = {
    name: form.name.value,
    phone: form.phone.value,
    type: form.type.value,
    vehicle: form.vehicle.value,
    details: form.details.value
  };

  const result = await submitToSupabase(formData);

  if (result.success) {
    formMsg.textContent = '✓ Thank you! We\'ll be in touch within 24 hours.';
    formMsg.style.color = '#25d366';
    form.reset();
  } else {
    formMsg.textContent = '✗ Something went wrong. Please try again or WhatsApp us directly.';
    formMsg.style.color = '#e8551f';
  }

  // Re-enable button
  submitBtn.disabled = false;
  submitBtn.textContent = 'Get My Valuation';
});

// Scroll reveal animations — skipped on homepage (GSAP handles it there)
window.initReveals = function (scope) {
  if (typeof gsap !== 'undefined') return;
  if (!window.__revealIO) {
    window.__revealIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('revealed');
          window.__revealIO.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  }
  (scope || document).querySelectorAll(
    '.stock-card, .review-card, .card, .stat, .contact-item, .sell-form, .stock-thumb, .gallery img'
  ).forEach(el => {
    if (el.classList.contains('reveal')) return;
    el.classList.add('reveal');
    window.__revealIO.observe(el);
  });
};
document.addEventListener('DOMContentLoaded', () => window.initReveals(document));

// Snowfall — flakes + snowmen drifting down slowly (hidden if reduced motion)
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const SNOWMAN_SVG = `<svg viewBox="0 0 48 72" width="46" height="69" aria-hidden="true">
    <circle cx="24" cy="14" r="9" fill="#fff"/>
    <circle cx="24" cy="42" r="15" fill="#fff"/>
    <circle cx="21" cy="12" r="1.4" fill="#22262e"/>
    <circle cx="27" cy="12" r="1.4" fill="#22262e"/>
    <polygon points="24,15 33,17 24,19" fill="#e8551f"/>
    <circle cx="20" cy="40" r="1.6" fill="#22262e"/>
    <circle cx="28" cy="40" r="1.6" fill="#22262e"/>
    <circle cx="20" cy="45" r="1.6" fill="#22262e"/>
    <circle cx="28" cy="45" r="1.6" fill="#22262e"/>
    <line x1="10" y1="38" x2="2" y2="30" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/>
    <line x1="38" y1="38" x2="46" y2="30" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/>
  </svg>`;

  const MISTLETOE_SVG = `<svg viewBox="0 0 40 48" width="34" height="41" aria-hidden="true">
    <path d="M20 4 C10 10, 6 20, 8 30 C10 40, 16 44, 20 46 C24 44, 30 40, 32 30 C34 20, 30 10, 20 4 Z" fill="#2e7d46"/>
    <path d="M20 8 C14 14, 12 22, 14 30" stroke="#1e5c30" stroke-width="1.5" fill="none"/>
    <circle cx="15" cy="18" r="2.4" fill="#fff"/>
    <circle cx="25" cy="16" r="2.4" fill="#fff"/>
    <circle cx="20" cy="28" r="2.4" fill="#fff"/>
    <circle cx="13" cy="34" r="2" fill="#fff"/>
    <circle cx="27" cy="33" r="2" fill="#fff"/>
  </svg>`;

  function spawn() {
    const layer = document.createElement('div');
    layer.id = 'snowfall';
    layer.setAttribute('aria-hidden', 'true');

    // Snowflakes — slow, varied sizes
    const flakes = ['❄', '❅', '❆'];
    for (let i = 0; i < 28; i++) {
      const f = document.createElement('span');
      f.className = 'snowflake';
      f.textContent = flakes[Math.floor(Math.random() * flakes.length)];
      const size = 10 + Math.random() * 16;
      f.style.left = Math.random() * 100 + 'vw';
      f.style.fontSize = size + 'px';
      f.style.opacity = (0.4 + Math.random() * 0.5).toFixed(2);
      f.style.animationDuration = (18 + Math.random() * 22) + 's';
      f.style.animationDelay = (-Math.random() * 40) + 's';
      layer.appendChild(f);
    }

    // Snowmen — fewer, bigger, slower
    for (let i = 0; i < 4; i++) {
      const m = document.createElement('div');
      m.className = 'snowman-wrap';
      m.innerHTML = SNOWMAN_SVG;
      m.style.left = (5 + Math.random() * 90) + 'vw';
      m.style.opacity = (0.5 + Math.random() * 0.3).toFixed(2);
      m.style.animationDuration = (30 + Math.random() * 20) + 's';
      m.style.animationDelay = (-Math.random() * 50) + 's';
      layer.appendChild(m);
    }

    // Mistletoe sprigs — a few, mid-size, mid-speed
    for (let i = 0; i < 5; i++) {
      const t = document.createElement('div');
      t.className = 'mistletoe-wrap';
      t.innerHTML = MISTLETOE_SVG;
      t.style.left = (3 + Math.random() * 94) + 'vw';
      t.style.opacity = (0.45 + Math.random() * 0.35).toFixed(2);
      t.style.animationDuration = (24 + Math.random() * 18) + 's';
      t.style.animationDelay = (-Math.random() * 45) + 's';
      layer.appendChild(t);
    }

    document.body.appendChild(layer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', spawn);
  } else {
    spawn();
  }
})();
