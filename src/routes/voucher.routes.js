const router = require('express').Router();
const controller = require('../controllers/voucher.controller');

// create voucher
router.post('/', controller.createVoucher);

// get active vouchers
router.get('/active', controller.getActiveVouchers);

// validate
router.post('/validate', controller.validateVoucher);

// reserve
router.post('/reserve', controller.reserveCoupon);

// commit
router.post('/commit', controller.commitCoupon);

// rollback
router.post('/rollback', controller.rollbackCoupon);

module.exports = router;