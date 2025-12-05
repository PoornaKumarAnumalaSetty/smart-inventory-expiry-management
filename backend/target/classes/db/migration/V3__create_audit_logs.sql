-- V3: Create audit_logs table for tracking all data changes
-- This provides compliance, security, and debugging capabilities

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    entity_name VARCHAR(100) NOT NULL,
    entity_id BIGINT,
    action VARCHAR(50) NOT NULL,
    changed_data JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_logs(entity_name, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);

-- GIN index for JSONB queries
CREATE INDEX IF NOT EXISTS idx_audit_changed_data ON audit_logs USING GIN(changed_data);

COMMENT ON TABLE audit_logs IS 'Audit trail for all data modifications';
COMMENT ON COLUMN audit_logs.entity_name IS 'Name of the entity being modified (e.g., Item, User)';
COMMENT ON COLUMN audit_logs.action IS 'Type of action (CREATE, UPDATE, DELETE, LOGIN, etc.)';
COMMENT ON COLUMN audit_logs.changed_data IS 'JSON containing old and new values';
