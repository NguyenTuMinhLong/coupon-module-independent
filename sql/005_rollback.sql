BEGIN;

UPDATE coupon_usages
SET status = 'ROLLED_BACK',
    rolled_back_at = NOW()
WHERE booking_id = $1
  AND status = 'RESERVED'
RETURNING *;

COMMIT;