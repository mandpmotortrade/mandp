-- Create table for vehicle inquiries
CREATE TABLE vehicle_inquiries (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  vehicle_type TEXT NOT NULL,
  vehicle TEXT,
  details TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE vehicle_inquiries ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (for the contact form)
CREATE POLICY "Allow public insert" ON vehicle_inquiries
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow service role to read all data
CREATE POLICY "Allow service role read" ON vehicle_inquiries
  FOR SELECT
  TO service_role
  USING (true);
