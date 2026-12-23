CREATE TABLE IF NOT EXISTS stock_notifications (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL,
  vehicle_type TEXT NOT NULL DEFAULT 'all',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS stock_notifications_type_idx ON stock_notifications(vehicle_type);

GRANT INSERT ON public.stock_notifications TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_notifications TO service_role;
