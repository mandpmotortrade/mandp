// Vehicle display functionality for main site
// SUPABASE_URL and SUPABASE_ANON_KEY are defined in supabase.js

// Detect vehicle type page: /cars /vans /lorries /caravans or ?type=Car
const TYPE_PAGES = { '/cars': 'Car', '/vans': 'Van', '/lorries': 'Lorry', '/caravans': 'Caravan', '/plant': 'Plant' };
const cleanPath = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
const pageType = TYPE_PAGES[cleanPath] || new URLSearchParams(location.search).get('type') || null;
const TYPE_LABELS = { Car: 'Cars', Van: 'Vans', Lorry: 'Lorries', Caravan: 'Caravans', Plant: 'Plant', Forklift: 'Forklifts' };
const pageLabel = pageType ? (TYPE_LABELS[pageType] || pageType) : null;

async function loadVehicles() {
  try {
    if (typeof loadSiteSettings === 'function') await loadSiteSettings();
    if (pageLabel) {
      document.title = `${pageLabel} For Sale | M&P Motor Trade`;
      const h = document.getElementById('pageTitle');
      if (h) h.innerHTML = `${pageLabel} <span class="accent-word">For Sale</span>`;
    }
    let url = `${SUPABASE_URL}/rest/v1/vehicles?order=is_featured.desc,created_at.desc`;
    const response = await fetch(url, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    const vehicles = await response.json();
    window.__allVehicles = vehicles;
    renderVehicles(vehicles);
  } catch (error) {
    console.error('Error loading vehicles:', error);
    document.getElementById('stockGrid').innerHTML = `
      <div class="stock-card">
        <div class="stock-body">
          <p>Error loading vehicles. Please try again later.</p>
        </div>
      </div>
    `;
  }
}

function renderVehicles(vehicles) {
  const stockGrid = document.getElementById('stockGrid');

  // Apply homepage filters if present
  const activePill = document.querySelector('#stockFilters .sf-pill.active');
  const statusFilter = activePill ? activePill.dataset.status : 'all';
  const typeSelect = document.getElementById('stockTypeFilter');
  const typeFilter = typeSelect ? typeSelect.value : 'all';
  const hasActiveFilters = statusFilter !== 'all' || typeFilter !== 'all';
  vehicles = vehicles.filter(v =>
    (!pageType || v.type === pageType) &&
    (statusFilter === 'all' || v.status === statusFilter) &&
    (typeFilter === 'all' || v.type === typeFilter)
  );
  // Available first (featured/newest order), sold shuffled randomly at the bottom
  const available = vehicles.filter(v => v.status !== 'sold');
  const sold = vehicles.filter(v => v.status === 'sold').sort(() => Math.random() - 0.5);
  vehicles = [...available, ...sold];
  window.__displayedVehicles = vehicles;

  if (!vehicles || vehicles.length === 0) {
    const msg = pageLabel
      ? `No ${pageLabel.toLowerCase()} available at the moment.`
      : (hasActiveFilters ? 'No motors match your filters.' : 'No motors available at the moment.');

    // On empty category pages, show real cards from categories that have stock
    if (pageType) {
      const others = (window.__allVehicles || [])
        .filter(v => v.status !== 'sold' && v.type && v.type !== pageType && TYPE_LABELS[v.type])
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);
      if (others.length) {
        const PAGE_FOR_TYPE = { Car: 'cars.html', Van: 'vans.html', Lorry: 'lorries.html', Caravan: 'caravans.html', Plant: 'plant.html' };
        stockGrid.innerHTML = `
          <div class="stock-card" style="cursor:default;grid-column:1/-1;">
            <div class="stock-body"><p>${msg} Check back soon. Meanwhile, take a look at these:</p></div>
          </div>
          <div class="stock-thumbs" style="grid-column:1/-1;">
            ${others.map(v => `
              <a class="stock-thumb" href="${PAGE_FOR_TYPE[v.type] || 'browse.html?type=' + encodeURIComponent(v.type)}">
                <img src="${(v.images && v.images[0]) || 'https://via.placeholder.com/400x250?text=No+Image'}" alt="${v.title}" loading="lazy">
                <div class="stock-thumb-info">
                  <strong>${v.title}</strong>
                  <span>£${(v.price || 0).toLocaleString()}</span>
                  <em>${TYPE_LABELS[v.type] || v.type}</em>
                </div>
              </a>
            `).join('')}
          </div>
          ${notifyFormHtml()}
        `;
        if (window.initReveals) window.initReveals(stockGrid);
        bindNotifyForm();
        return;
      }
    }

    let suggestHtml = '';
    if (hasActiveFilters && !pageType) {
      suggestHtml = `<p class="stock-note" style="margin-top:16px;"><button class="sf-pill sf-reset" type="button">Show all motors</button></p>`;
    }

    stockGrid.innerHTML = `
      <div class="stock-card" style="cursor:default;">
        <div class="stock-body">
          <p>${msg} Check back soon, we restock regularly.</p>
          ${suggestHtml}
        </div>
      </div>
      ${notifyFormHtml()}
    `;
    if (window.initReveals) window.initReveals(stockGrid);
    bindNotifyForm();
    return;
  }

  stockGrid.innerHTML = vehicles.map((vehicle, vidx) => vehicleCardHtml(vehicle, vidx)).join('');
  if (window.initReveals) window.initReveals(stockGrid);
}

// Stock notification signup (empty states)
function notifyFormHtml() {
  const label = pageType ? (TYPE_LABELS[pageType] || pageType) : 'new motors';
  return `
    <form class="notify-form" id="notifyForm" style="grid-column:1/-1;">
      <p class="notify-text">Get an email when new ${label.toLowerCase()} land:</p>
      <div class="notify-row">
        <input type="email" id="notifyEmail" placeholder="Your email address" required>
        <button type="submit" class="btn btn-small btn-orange">Notify Me</button>
      </div>
      <p class="notify-msg" id="notifyMsg"></p>
    </form>`;
}

function bindNotifyForm() {
  const form = document.getElementById('notifyForm');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('notifyEmail').value.trim();
    const msg = document.getElementById('notifyMsg');
    const btn = form.querySelector('button');
    btn.disabled = true;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/stock_notifications`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ email, vehicle_type: pageType || 'all' })
      });
      if (res.ok) {
        msg.textContent = "You're on the list — we'll email you when matching stock arrives.";
        msg.style.color = '#4ade80';
        form.reset();
      } else if (res.status === 409) {
        msg.textContent = "You're already on the list for this — we'll let you know.";
        msg.style.color = '#4ade80';
      } else {
        throw new Error('subscribe failed');
      }
    } catch (err) {
      msg.textContent = 'Something went wrong — try WhatsApp us instead.';
      msg.style.color = '#f87171';
    }
    btn.disabled = false;
  });
}

function vehicleCardHtml(vehicle, vidx) {

    const images = vehicle.images || [];
    const mainImage = images[0] || 'https://via.placeholder.com/400x250?text=No+Image';
    const thumbImages = images.slice(0, 5); // Show up to 5 thumbnails
    const isSold = vehicle.status === 'sold';
    const isFeatured = vehicle.is_featured;
    const isJustIn = vehicle.is_just_in;

    // Build spec chips
    let specChips = '';
    if (vehicle.type) specChips += `<span class="chip chip-type">${vehicle.type}</span>`;
    if (vehicle.mileage) specChips += `<span class="chip chip-miles">${vehicle.mileage.toLocaleString()} miles</span>`;
    if (vehicle.year) specChips += `<span class="chip chip-year">${vehicle.year}</span>`;
    if (vehicle.condition) specChips += `<span class="chip chip-cond">${vehicle.condition}</span>`;
    if (vehicle.transmission) specChips += `<span class="chip chip-trans">${vehicle.transmission}</span>`;
    specChips += vehicle.logbook
      ? `<span class="chip chip-paper">✓ Logbook</span>`
      : `<span class="chip chip-paper-no">✕ Logbook</span>`;
    specChips += vehicle.service_history
      ? `<span class="chip chip-paper">✓ Service history</span>`
      : `<span class="chip chip-paper-no">✕ Service history</span>`;

    // Build image HTML
    let imageHtml = '';
    if (isSold) {
      imageHtml = `
        <div class="stock-img">
          <span class="sold-ribbon">SOLD</span>
          <img src="${mainImage}" alt="${vehicle.title}" loading="lazy">
        </div>
      `;
    } else if (isJustIn) {
      imageHtml = `
        <div class="stock-img">
          <span class="just-in-badge">JUST IN</span>
          <img src="${mainImage}" alt="${vehicle.title}" loading="lazy">
          <span class="photo-count">${images.length} photos</span>
        </div>
        ${thumbImages.length > 1 ? `
          <div class="thumb-strip" data-vehicle="${vehicle.title}">
            ${thumbImages.map((img, idx) => `
              <img src="${img}" alt="${vehicle.title} photo ${idx + 1}" loading="lazy" data-idx="${idx}">
            `).join('')}
          </div>
        ` : ''}
      `;
    } else {
      imageHtml = `
        <div class="stock-img">
          <img src="${mainImage}" alt="${vehicle.title}" loading="lazy">
          ${images.length > 1 ? `<span class="photo-count">${images.length} photos</span>` : ''}
        </div>
        ${thumbImages.length > 1 ? `
          <div class="thumb-strip" data-vehicle="${vehicle.title}">
            ${thumbImages.map((img, idx) => `
              <img src="${img}" alt="${vehicle.title} photo ${idx + 1}" loading="lazy" data-idx="${idx}">
            `).join('')}
          </div>
        ` : ''}
      `;
    }

    // Build footer
    let footerHtml = '';
    if (isSold) {
      footerHtml = `<div class="stock-foot"><strong>Sold</strong></div>`;
    } else {
      footerHtml = `
        <div class="stock-foot">
          <strong>£${vehicle.price.toLocaleString()}</strong>
          <a class="btn btn-small" target="_blank" rel="noopener" href="https://wa.me/${typeof waNumber === 'function' ? waNumber() : '27000000000'}?text=Hello%2C%20I%20am%20interested%20in%20the%20${encodeURIComponent(vehicle.title)}">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="vertical-align:-3px;margin-right:6px"><path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.82 9.82 0 0 1 9.88 9.9c0 5.45-4.43 9.87-9.88 9.87m8.42-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.47-8.4"/></svg>Enquire</a>
        </div>
      `;
    }

    return `
      <div class="stock-card ${isFeatured && !isSold ? 'featured' : ''} ${isSold ? 'sold' : ''}" data-vidx="${vidx}">
        ${imageHtml}
        <div class="stock-body">
          <h3>${vehicle.title} ${isSold ? '<span class="sold-badge">SOLD</span>' : ''}</h3>
          ${isSold ? '' : `
          ${vehicle.description ? `<p>${vehicle.description}</p>` : ''}
          <div class="spec-chips">${specChips}</div>
          ${footerHtml}`}
        </div>
      </div>
    `;
}


// Initialize lightbox for thumbnails
document.addEventListener('DOMContentLoaded', () => {
  // Load vehicles
  loadVehicles();

  // Stock filters (homepage)
  document.querySelectorAll('#stockFilters .sf-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#stockFilters .sf-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      if (window.__allVehicles) renderVehicles(window.__allVehicles);
    });
  });
  const typeSelect = document.getElementById('stockTypeFilter');
  if (typeSelect) {
    typeSelect.addEventListener('change', () => {
      if (window.__allVehicles) renderVehicles(window.__allVehicles);
    });
  }

  // "Show all motors" reset button inside empty state (delegated — grid re-renders)
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.sf-reset')) return;
    document.querySelectorAll('#stockFilters .sf-pill').forEach(p => p.classList.remove('active'));
    const all = document.querySelector('#stockFilters .sf-pill[data-status="all"]');
    if (all) all.classList.add('active');
    const sel = document.getElementById('stockTypeFilter');
    if (sel) sel.value = 'all';
    if (window.__allVehicles) renderVehicles(window.__allVehicles);
  });

  // Lightbox functionality
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  let currentImages = [];
  let currentIndex = 0;

  // Add click handlers to thumbnails
  document.addEventListener('click', (e) => {
    if (e.target.tagName === 'IMG' && e.target.closest('.thumb-strip')) {
      const thumbStrip = e.target.closest('.thumb-strip');
      const vehicleTitle = thumbStrip.getAttribute('data-vehicle');
      const thumbs = Array.from(thumbStrip.querySelectorAll('img'));
      
      // Get all images from the stock card
      const stockCard = thumbStrip.closest('.stock-card');
      const stockImg = stockCard.querySelector('.stock-img img');
      
      currentImages = [stockImg.src, ...thumbs.map(t => t.src)];
      currentIndex = thumbs.indexOf(e.target) + 1; // +1 because stock image is first
      
      showLightbox(currentImages[currentIndex], vehicleTitle);
    }
  });

  // Click anywhere on a vehicle card → open full gallery
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.stock-card');
    if (!card || e.target.closest('a') || e.target.closest('.thumb-strip')) return;
    const v = window.__displayedVehicles && window.__displayedVehicles[card.dataset.vidx];
    const imgs = (v && v.images && v.images.length) ? v.images
      : [card.querySelector('.stock-img img')?.src].filter(Boolean);
    if (!imgs.length) return;
    currentImages = imgs;
    currentIndex = 0;
    showLightbox(imgs[0], v ? v.title : '');
    e.preventDefault();
  });

  function showLightbox(src, caption) {
    lbImg.src = src;
    lbImg.alt = caption;
    lbCaption.textContent = currentImages.length > 1 ? `${caption} (1 / ${currentImages.length})` : caption;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Lightbox navigation
  document.querySelector('.lb-close').addEventListener('click', closeLightbox);

  document.querySelector('.lb-prev').addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
    lbImg.src = currentImages[currentIndex];
    lbCaption.textContent = `${lbImg.alt} (${currentIndex + 1} / ${currentImages.length})`;
  });

  document.querySelector('.lb-next').addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % currentImages.length;
    lbImg.src = currentImages[currentIndex];
    lbCaption.textContent = `${lbImg.alt} (${currentIndex + 1} / ${currentImages.length})`;
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') document.querySelector('.lb-prev').click();
    if (e.key === 'ArrowRight') document.querySelector('.lb-next').click();
  });
});
