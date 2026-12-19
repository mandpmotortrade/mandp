-- Site settings table (key/value)
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read settings" ON site_settings
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow public write settings" ON site_settings
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public update settings" ON site_settings
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE ON site_settings TO anon;

-- Seed default settings
INSERT INTO site_settings (key, value) VALUES
  ('whatsapp_number', '27000000000'),
  ('phone_number', '+27 00 000 0000'),
  ('business_name', 'M&P Motor Trade')
ON CONFLICT (key) DO NOTHING;

-- Allow admin (anon key) to read inquiries and manage them
CREATE POLICY "Allow anon read inquiries" ON vehicle_inquiries
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow anon delete inquiries" ON vehicle_inquiries
  FOR DELETE TO anon USING (true);

GRANT SELECT, DELETE ON public.vehicle_inquiries TO anon;
