const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const transactionRouter = require('./routers/transactionRouter.js');
const stationRouter = require('./routers/stationRouter.js');
const adminRouter = require('./routers/adminRouter.js');
const authRouter = require('./routers/authRouter.js');
const carRouter = require('./routers/carRouter.js');
const bookingRouter = require('./routers/bookingRouter.js');
const sessionRouter = require('./routers/sessionRouter.js');

dotenv.config();
const PORT = process.env.PORT || 5000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/transactions', transactionRouter);
app.use('/stations', stationRouter);
app.use('/admin', adminRouter);
app.use('/users', authRouter);
app.use('/vehicles', carRouter);
app.use('/bookings', bookingRouter);
app.use('/sessions', sessionRouter);

// Health check
app.get('/api/checkHealth', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'EV Charger Backend is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
