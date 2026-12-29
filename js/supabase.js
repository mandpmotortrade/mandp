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


