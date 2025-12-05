-- V2: Add unit_price and thumbnail_url columns to items table
-- This enables inventory value tracking and image thumbnailing

ALTER TABLE items ADD COLUMN IF NOT EXISTS unit_price NUMERIC(12,2) DEFAULT 0.00;
ALTER TABLE items ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;

-- Add index for better query performance on price-based queries
CREATE INDEX IF NOT EXISTS idx_items_unit_price ON items(unit_price);

-- Update existing items with default unit price (can be updated later)
UPDATE items SET unit_price = 0.00 WHERE unit_price IS NULL;

COMMENT ON COLUMN items.unit_price IS 'Price per unit in the base currency';
COMMENT ON COLUMN items.thumbnail_url IS 'URL to the thumbnail version of the item image';
