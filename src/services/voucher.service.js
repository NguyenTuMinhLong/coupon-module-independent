const queries = require('../queries/voucher.queries');

const createVoucher = async (data) => {
  const {
    airline_id,
    code,
    type,
    value,
    min_order,
    max_discount,
    expiry_at,
    usage_limit,
    is_active,
  } = data;

  if (airline_id == null) {
    throw { status: 400, message: 'airline_id is required' };
  }

  if (!code) {
    throw { status: 400, message: 'code is required' };
  }

  if (!type) {
    throw { status: 400, message: 'type is required' };
  }

  const normalizedType = String(type).toUpperCase();

  if (!['PERCENT', 'FIXED'].includes(normalizedType)) {
    throw { status: 400, message: 'type must be PERCENT or FIXED' };
  }

  if (value == null || Number(value) <= 0) {
    throw { status: 400, message: 'value must be greater than 0' };
  }

  if (normalizedType === 'PERCENT' && Number(value) > 100) {
    throw { status: 400, message: 'PERCENT voucher value cannot exceed 100' };
  }

  if (!expiry_at) {
    throw { status: 400, message: 'expiry_at is required' };
  }

  const existing = await queries.getVoucherByCode(code);
  if (existing) {
    throw { status: 400, message: 'Voucher code already exists' };
  }

  const res = await queries.createVoucher({
    airline_id,
    code,
    type: normalizedType,
    value: Number(value),
    min_order: Number(min_order || 0),
    max_discount: max_discount == null ? null : Number(max_discount),
    expiry_at,
    usage_limit: Number(usage_limit || 1),
    is_active: is_active ?? true,
  });

  return res.rows[0];
};

const getActiveVouchers = async () => {
  const res = await queries.getActiveVouchers();
  return res.rows;
};

const validateVoucher = async ({ code, order_amount }) => {
  if (!code) {
    throw { status: 400, message: 'code is required' };
  }

  if (order_amount == null || Number(order_amount) <= 0) {
    throw { status: 400, message: 'order_amount must be greater than 0' };
  }

  const voucher = await queries.getVoucherByCode(code);

  if (!voucher) {
    throw { status: 404, message: 'Voucher not found' };
  }

  if (!voucher.is_active) {
    throw { status: 400, message: 'Voucher is inactive' };
  }

  if (new Date(voucher.expiry_at) <= new Date()) {
    throw { status: 400, message: 'Voucher expired' };
  }

  if (Number(voucher.used_count) >= Number(voucher.usage_limit)) {
    throw { status: 400, message: 'Voucher hết lượt' };
  }

  if (Number(order_amount) < Number(voucher.min_order)) {
    throw {
      status: 400,
      message: `Không đủ min order. Tối thiểu ${Number(voucher.min_order).toLocaleString('vi-VN')}đ`,
    };
  }

  let discount = 0;

  if (voucher.type === 'PERCENT') {
    discount = (Number(order_amount) * Number(voucher.value)) / 100;

    if (voucher.max_discount != null) {
      discount = Math.min(discount, Number(voucher.max_discount));
    }
  } else {
    discount = Number(voucher.value);
  }

  discount = Math.min(discount, Number(order_amount));

  return {
    voucher,
    discount,
    final_amount: Number(order_amount) - discount,
    message: `Áp dụng thành công! Giảm ${discount.toLocaleString('vi-VN')}đ`,
  };
};

const reserveCoupon = async ({ user_id, booking_id, code, order_amount }) => {
  if (user_id == null) {
    throw { status: 400, message: 'user_id is required' };
  }

  if (booking_id == null) {
    throw { status: 400, message: 'booking_id is required' };
  }

  const validated = await validateVoucher({ code, order_amount });

  const res = await queries.reserveCoupon({
    coupon_id: validated.voucher.id,
    user_id,
    booking_id,
    discount: validated.discount,
  });

  if (res.rowCount === 0) {
    throw { status: 400, message: 'Booking đã reserve hoặc used coupon rồi' };
  }

  return res.rows[0];
};

const commitCoupon = async (booking_id) => {
  if (booking_id == null) {
    throw { status: 400, message: 'booking_id is required' };
  }

  const res = await queries.commitCoupon(booking_id);

  if (res.rowCount === 0) {
    throw {
      status: 400,
      message: 'Commit thất bại (chưa reserve hoặc voucher hết lượt)',
    };
  }

  return res.rows[0];
};

const rollbackCoupon = async (booking_id) => {
  if (booking_id == null) {
    throw { status: 400, message: 'booking_id is required' };
  }

  const res = await queries.rollbackCoupon(booking_id);

  if (res.rowCount === 0) {
    throw { status: 400, message: 'Không có reservation để rollback' };
  }

  return res.rows[0];
};

module.exports = {
  createVoucher,
  getActiveVouchers,
  validateVoucher,
  reserveCoupon,
  commitCoupon,
  rollbackCoupon,
};