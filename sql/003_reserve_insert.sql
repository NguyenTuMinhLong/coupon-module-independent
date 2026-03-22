BEGIN;

-- 1. Lock voucher + validate
SELECT *
FROM vouchers
WHERE code = $1
  AND is_active = TRUE
  AND expiry_at > NOW()
  AND used_count < usage_limit
FOR UPDATE;

-- 2. Prevent duplicate reserve (booking only 1 active)
INSERT INTO coupon_usages (
    coupon_id,
    user_id,
    booking_id,
    status,
    discount_amount,
    reserved_at
)
SELECT
    $2, $3, $4, 'RESERVED', $5, NOW()
WHERE NOT EXISTS (
    SELECT 1
    FROM coupon_usages
    WHERE booking_id = $4
      AND status IN ('RESERVED', 'USED')
)
RETURNING *;

COMMIT;