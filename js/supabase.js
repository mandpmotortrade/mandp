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

// Form submission handler
document.getElementById('sellForm').addEventListener('submit', async (e) => {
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
  submitBtn.textContent = 'Request Valuation';
});
