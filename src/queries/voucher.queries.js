const pool = require('../config/database');

const createVoucher = async (data) => {
  const { airline_id, code, type, value, min_order, max_discount, expiry_at, usage_limit, is_active } = data;
  const result = await pool.query(
    `INSERT INTO vouchers (airline_id, code, type, value, min_order, max_discount, expiry_at, usage_limit, is_active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [airline_id, code.toUpperCase(), type, value, min_order ?? 0, max_discount ?? null, expiry_at, usage_limit ?? 1, is_active ?? true]
  );
  return result.rows[0];
};

const getVoucherByCode = async (code) => {
  const result = await pool.query(`SELECT * FROM vouchers WHERE code = $1 LIMIT 1`, [code.toUpperCase()]);
  return result.rows[0] || null;
};

const getActiveVouchers = async () => {
  const result = await pool.query(
    `SELECT * FROM vouchers
     WHERE is_active = TRUE AND expiry_at > NOW() AND used_count < usage_limit
     ORDER BY created_at DESC`
  );
  return result.rows;
};

const incrementUsedCountAtomic = async (id) => {
  const result = await pool.query(
    `UPDATE vouchers
     SET used_count = used_count + 1
     WHERE id = $1
       AND is_active = TRUE
       AND expiry_at > NOW()
       AND used_count < usage_limit
     RETURNING *`,
    [id]
  );
  return result.rows[0] || null;
};

module.exports = { createVoucher, getVoucherByCode, getActiveVouchers, incrementUsedCountAtomic };
