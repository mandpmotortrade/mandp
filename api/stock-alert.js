// Sends stock alert emails via Resend when new matching vehicles are added.
// POST /api/stock-alert  { "vehicle_type": "Car", "title": "Ford Focus" }

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://ikbygpiijppmynbpnqat.supabase.co';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const RESEND_KEY = process.env.RESEND_API_KEY;
const FROM = process.env.ALERT_FROM || 'MANDP Motor Trade <onboarding@resend.dev>';

const TYPE_LABELS = {
  Car: 'Cars', Van: 'Vans', Lorry: 'Lorries', Caravan: 'Caravans',
  Plant: 'Plant', Forklift: 'Forklifts'
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!SERVICE_KEY || !RESEND_KEY) return res.status(500).json({ error: 'Server not configured' });

  const { vehicle_type, title } = req.body || {};
  if (!vehicle_type) return res.status(400).json({ error: 'vehicle_type required' });

  try {
    // Subscribers for this type plus 'all'
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/stock_notifications?vehicle_type=in.(${encodeURIComponent(vehicle_type)},all)&select=email`,
      { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } }
    );
    const subs = await r.json();
    if (!Array.isArray(subs) || subs.length === 0) {
      return res.status(200).json({ sent: 0, message: 'No subscribers' });
    }

    // Dedupe emails
    const emails = [...new Set(subs.map(s => s.email).filter(Boolean))];
    const label = TYPE_LABELS[vehicle_type] || vehicle_type;
    const subject = `New ${label} in stock${title ? `: ${title}` : ''} | M&P Motor Trade`;
    const text = `Hi,\n\nGood news — we've just added new ${label.toLowerCase()} to our stock${title ? ` (${title})` : ''}.\n\nTake a look: https://mandpmotors.co.uk/${vehicle_type === 'Car' ? 'cars' : vehicle_type === 'Van' ? 'vans' : vehicle_type === 'Lorry' ? 'lorries' : vehicle_type === 'Caravan' ? 'caravans' : vehicle_type === 'Plant' ? 'plant' : 'browse.html?type=' + encodeURIComponent(vehicle_type)}\n\nOr message us on WhatsApp: https://wa.me/447476661754\n\nM&P Motor Trade`;

    let sent = 0;
    for (const email of emails) {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: FROM, to: email, subject, text })
      });
      if (resp.ok) sent++;
    }
    return res.status(200).json({ sent, total: emails.length });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
