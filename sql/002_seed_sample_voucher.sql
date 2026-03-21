INSERT INTO vouchers (
    airline_id, code, type, value, min_order, max_discount, expiry_at, usage_limit, is_active
) VALUES (
    1, 'SUMMER30', 'PERCENT', 30, 500000, 450000, '2026-12-31 23:59:59', 100, TRUE
) ON CONFLICT (code) DO NOTHING;
