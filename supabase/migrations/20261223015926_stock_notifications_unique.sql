CREATE UNIQUE INDEX IF NOT EXISTS stock_notifications_email_type_key
  ON stock_notifications(email, vehicle_type);
