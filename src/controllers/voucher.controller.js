const service = require('../services/voucher.service');

const createVoucher = async (req, res, next) => {
  try {
    const voucher = await service.createVoucher(req.body);
    res.status(201).json({ success: true, message: 'Tạo voucher thành công', data: voucher });
  } catch (err) { next(err); }
};

const getActiveVouchers = async (req, res, next) => {
  try {
    const vouchers = await service.getActiveVouchers();
    res.json({ success: true, data: vouchers });
  } catch (err) { next(err); }
};

const validateVoucher = async (req, res, next) => {
  try {
    const result = await service.validateVoucher(req.body);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

const applyVoucher = async (req, res, next) => {
  try {
    const result = await service.applyVoucher(req.body);
    res.json({ success: true, message: 'Apply voucher thành công', data: result });
  } catch (err) { next(err); }
};

module.exports = { createVoucher, getActiveVouchers, validateVoucher, applyVoucher };
