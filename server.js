require('dotenv').config();
const express = require('express');
const voucherRoutes = require('./src/routes/voucher.routes');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Coupon module independent is running' });
});

app.use('/api/vouchers', voucherRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
