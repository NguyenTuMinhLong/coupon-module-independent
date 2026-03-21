ROLLBACK;

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS vouchers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    airline_id INTEGER NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    type VARCHAR(10) NOT NULL CHECK (type IN ('PERCENT', 'FIXED')),
    value NUMERIC(12,2) NOT NULL CHECK (value > 0),
    min_order NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (min_order >= 0),
    max_discount NUMERIC(12,2) NULL CHECK (max_discount IS NULL OR max_discount >= 0),
    expiry_at TIMESTAMP NOT NULL,
    usage_limit INT NOT NULL DEFAULT 1 CHECK (usage_limit >= 1),
    used_count INT NOT NULL DEFAULT 0 CHECK (used_count >= 0 AND used_count <= usage_limit),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vouchers_code ON vouchers(code);
CREATE INDEX IF NOT EXISTS idx_vouchers_airline_id ON vouchers(airline_id);
CREATE INDEX IF NOT EXISTS idx_vouchers_expiry_at ON vouchers(expiry_at);
CREATE INDEX IF NOT EXISTS idx_vouchers_is_active ON vouchers(is_active);

CREATE OR REPLACE FUNCTION set_vouchers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_vouchers_set_updated_at ON vouchers;

CREATE TRIGGER trg_vouchers_set_updated_at
BEFORE UPDATE ON vouchers
FOR EACH ROW
EXECUTE FUNCTION set_vouchers_updated_at();

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'chk_vouchers_percent_value'
    ) THEN
        ALTER TABLE vouchers
        ADD CONSTRAINT chk_vouchers_percent_value
        CHECK (((type = 'PERCENT' AND value <= 100) OR (type = 'FIXED')));
    END IF;
END $$;

COMMIT;
