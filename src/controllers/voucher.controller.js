const service = require('../services/voucher.service');

const createVoucher = async (req, res, next) => {
  try {
    const data = await service.createVoucher(req.body);
    res.status(201).json({
      success: true,
      message: 'Tạo voucher thành công',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const getActiveVouchers = async (req, res, next) => {
  try {
    const data = await service.getActiveVouchers();
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
};

const validateVoucher = async (req, res, next) => {
  try {
    const data = await service.validateVoucher(req.body);
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
};

const reserveCoupon = async (req, res, next) => {
  try {
    const data = await service.reserveCoupon(req.body);
    res.json({
      success: true,
      message: 'Reserve coupon thành công',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const commitCoupon = async (req, res, next) => {
  try {
    const data = await service.commitCoupon(req.body.booking_id);
    res.json({
      success: true,
      message: 'Commit coupon thành công',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const rollbackCoupon = async (req, res, next) => {
  try {
    const data = await service.rollbackCoupon(req.body.booking_id);
    res.json({
      success: true,
      message: 'Rollback coupon thành công',
      data,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createVoucher,
  getActiveVouchers,
  validateVoucher,
  reserveCoupon,
  commitCoupon,
  rollbackCoupon,
};