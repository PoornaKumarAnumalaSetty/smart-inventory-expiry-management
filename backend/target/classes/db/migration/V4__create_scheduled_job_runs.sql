-- V4: Create scheduled_job_runs table for tracking scheduler execution
-- This provides visibility into background job health and debugging

CREATE TABLE IF NOT EXISTS scheduled_job_runs (
    id BIGSERIAL PRIMARY KEY,
    job_name VARCHAR(255) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    finished_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) NOT NULL DEFAULT 'RUNNING',
    log TEXT,
    items_processed INTEGER DEFAULT 0,
    errors_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for querying job history
CREATE INDEX IF NOT EXISTS idx_job_runs_name ON scheduled_job_runs(job_name);
CREATE INDEX IF NOT EXISTS idx_job_runs_status ON scheduled_job_runs(status);
CREATE INDEX IF NOT EXISTS idx_job_runs_started_at ON scheduled_job_runs(started_at DESC);

-- Check constraint for valid status values
ALTER TABLE scheduled_job_runs 
ADD CONSTRAINT chk_job_run_status 
CHECK (status IN ('RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED'));

COMMENT ON TABLE scheduled_job_runs IS 'History of scheduled job executions';
COMMENT ON COLUMN scheduled_job_runs.job_name IS 'Name of the scheduled job (e.g., ExpiryNotificationJob)';
COMMENT ON COLUMN scheduled_job_runs.status IS 'Current status: RUNNING, COMPLETED, FAILED, CANCELLED';
COMMENT ON COLUMN scheduled_job_runs.log IS 'Execution log including errors and stack traces';
