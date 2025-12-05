-- V5: Add soft delete support and GDPR compliance fields
-- This enables data retention policies and user data management

ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS data_retention_days INTEGER DEFAULT 365;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_data_export_at TIMESTAMP WITH TIME ZONE;

-- Index for filtering active/deleted users
CREATE INDEX IF NOT EXISTS idx_users_deleted_at ON users(deleted_at) WHERE deleted_at IS NULL;

-- Add consumption rate tracking for improved waste forecasting
ALTER TABLE items ADD COLUMN IF NOT EXISTS consumption_rate NUMERIC(10,4) DEFAULT 0.0;

COMMENT ON COLUMN users.deleted_at IS 'Timestamp when user account was soft-deleted (NULL = active)';
COMMENT ON COLUMN users.data_retention_days IS 'Number of days to retain user data after deletion';
COMMENT ON COLUMN users.last_data_export_at IS 'Last time user exported their data (GDPR compliance)';
COMMENT ON COLUMN items.consumption_rate IS 'Average daily consumption rate for waste forecasting';
