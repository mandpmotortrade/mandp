-- Create table for admin users
CREATE TABLE admin_users (
  id BIGSERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table for vehicles
CREATE TABLE vehicles (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  year INTEGER,
  mileage INTEGER,
  price INTEGER NOT NULL,
  description TEXT,
  condition TEXT,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'sold')),
  is_featured BOOLEAN DEFAULT false,
  is_just_in BOOLEAN DEFAULT false,
  images JSONB DEFAULT '[]',
  specs JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

-- Policies for admin_users
CREATE POLICY "Allow admin read" ON admin_users
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow admin insert" ON admin_users
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Policies for vehicles (public can read)
CREATE POLICY "Allow public read" ON vehicles
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert" ON vehicles
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update" ON vehicles
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Allow public delete" ON vehicles
  FOR DELETE
  TO anon
  USING (true);

-- Grants
GRANT SELECT, INSERT ON public.admin_users TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vehicles TO anon;
GRANT USAGE, SELECT ON SEQUENCE public.admin_users_id_seq TO anon;
GRANT USAGE, SELECT ON SEQUENCE public.vehicles_id_seq TO anon;
