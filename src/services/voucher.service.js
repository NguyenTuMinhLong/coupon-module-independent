const queries = require('../queries/voucher.queries');

const createVoucher = async (data) => {
  if (!data.code) throw { status: 400, message: 'code is required' };
  if (!data.type) throw { status: 400, message: 'type is required' };
  if (!['PERCENT', 'FIXED'].includes(String(data.type).toUpperCase())) throw { status: 400, message: 'type must be PERCENT or FIXED' };
  if (data.value == null || Number(data.value) <= 0) throw { status: 400, message: 'value must be > 0' };
  if (!data.expiry_at) throw { status: 400, message: 'expiry_at is required' };
  if (data.airline_id == null) throw { status: 400, message: 'airline_id is required' };

  const existing = await queries.getVoucherByCode(data.code);
  if (existing) throw { status: 400, message: `Voucher code ${data.code.toUpperCase()} already exists` };

  return queries.createVoucher({ ...data, type: String(data.type).toUpperCase() });
};

const getActiveVouchers = async () => queries.getActiveVouchers();

const validateVoucher = async ({ code, order_amount }) => {
  if (!code) throw { status: 400, message: 'code is required' };
  if (order_amount == null || Number(order_amount) <= 0) throw { status: 400, message: 'order_amount must be > 0' };

  const voucher = await queries.getVoucherByCode(code);
  if (!voucher) throw { status: 404, message: 'Voucher does not exist' };
  if (!voucher.is_active) throw { status: 400, message: 'Voucher is inactive' };
  if (new Date(voucher.expiry_at) <= new Date()) throw { status: 400, message: 'Voucher has expired' };
  if (Number(voucher.used_count) >= Number(voucher.usage_limit)) throw { status: 400, message: 'Voucher usage limit reached' };
  if (Number(order_amount) < Number(voucher.min_order)) throw { status: 400, message: `Minimum order is ${Number(voucher.min_order).toLocaleString('vi-VN')}đ` };

  let discount = 0;
  if (voucher.type === 'PERCENT') {
    discount = (Number(order_amount) * Number(voucher.value)) / 100;
    if (voucher.max_discount != null) discount = Math.min(discount, Number(voucher.max_discount));
  } else {
    discount = Number(voucher.value);
  }
  discount = Math.min(discount, Number(order_amount));

  return {
    voucher,
    discount,
    final_amount: Number(order_amount) - discount,
    message: `Áp dụng thành công! Giảm ${discount.toLocaleString('vi-VN')}đ`
  };
};

const applyVoucher = async ({ code }) => {
  if (!code) throw { status: 400, message: 'code is required' };
  const voucher = await queries.getVoucherByCode(code);
  if (!voucher) throw { status: 404, message: 'Voucher does not exist' };
  const updated = await queries.incrementUsedCountAtomic(voucher.id);
  if (!updated) throw { status: 400, message: 'Voucher cannot be applied or usage limit reached' };
  return updated;
};

module.exports = { createVoucher, getActiveVouchers, validateVoucher, applyVoucher };
