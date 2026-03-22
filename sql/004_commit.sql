BEGIN;

WITH updated_usage AS (
    UPDATE coupon_usages
    SET status = 'USED',
        used_at = NOW()
    WHERE booking_id = $1
      AND status = 'RESERVED'
    RETURNING coupon_id
),
updated_voucher AS (
    UPDATE vouchers
    SET used_count = used_count + 1
    WHERE id = (SELECT coupon_id FROM updated_usage)
      AND used_count < usage_limit
    RETURNING *
)
SELECT * FROM updated_voucher;

COMMIT;