const router = require('express').Router();
const controller = require('../controllers/voucher.controller');
const { validateVoucherLimiter } = require('../middlewares/voucher-rate-limit');

router.post('/', controller.createVoucher);
router.get('/active', controller.getActiveVouchers);
router.post('/validate', validateVoucherLimiter, controller.validateVoucher);
router.post('/apply', controller.applyVoucher);

module.exports = router;
