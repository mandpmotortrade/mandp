ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS logbook BOOLEAN DEFAULT false;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS service_history BOOLEAN DEFAULT false;

UPDATE vehicles SET logbook = true, service_history = true WHERE paperwork = true;

ALTER TABLE vehicles DROP COLUMN IF EXISTS paperwork;
