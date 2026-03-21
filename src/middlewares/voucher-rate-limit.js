const rateLimit = require('express-rate-limit');
const validateVoucherLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many validate requests. Please try again later.' }
});
module.exports = { validateVoucherLimiter };
