const pool = require('../config/database');

const createVoucher = async ({
  airline_id,
  code,
  type,
  value,
  min_order,
  max_discount,
  expiry_at,
  usage_limit,
  is_active,
}) => {
  return pool.query(
    `
    INSERT INTO vouchers (
      airline_id,
      code,
      type,
      value,
      min_order,
      max_discount,
      expiry_at,
      usage_limit,
      is_active
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    RETURNING *
    `,
    [
      airline_id,
      code.toUpperCase(),
      type,
      value,
      min_order,
      max_discount,
      expiry_at,
      usage_limit,
      is_active,
    ]
  );
};

const getVoucherByCode = async (code) => {
  const res = await pool.query(
    `SELECT * FROM vouchers WHERE code = $1 LIMIT 1`,
    [code.toUpperCase()]
  );
  return res.rows[0] || null;
};

const getActiveVouchers = async () => {
  return pool.query(
    `
    SELECT *
    FROM vouchers
    WHERE is_active = TRUE
      AND expiry_at > NOW()
      AND used_count < usage_limit
    ORDER BY created_at DESC
    `
  );
};

const reserveCoupon = async ({ coupon_id, user_id, booking_id, discount }) => {
  return pool.query(
    `
    INSERT INTO coupon_usages (
      coupon_id,
      user_id,
      booking_id,
      status,
      discount_amount,
      reserved_at
    )
    SELECT
      $1, $2, $3, 'RESERVED', $4, NOW()
    WHERE NOT EXISTS (
      SELECT 1
      FROM coupon_usages
      WHERE booking_id = $3
        AND status IN ('RESERVED', 'USED')
    )
    RETURNING *
    `,
    [coupon_id, user_id, booking_id, discount]
  );
};

const commitCoupon = async (booking_id) => {
  return pool.query(
    `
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
    SELECT * FROM updated_voucher
    `,
    [booking_id]
  );
};

const rollbackCoupon = async (booking_id) => {
  return pool.query(
    `
    UPDATE coupon_usages
    SET status = 'ROLLED_BACK',
        rolled_back_at = NOW()
    WHERE booking_id = $1
      AND status = 'RESERVED'
    RETURNING *
    `,
    [booking_id]
  );
};

module.exports = {
  createVoucher,
  getVoucherByCode,
  getActiveVouchers,
  reserveCoupon,
  commitCoupon,
  rollbackCoupon,
};