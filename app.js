require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const inventoryRoutes = require('./routes/inventory');

const app = express();

// Middleware parse JSON body
app.use(express.json());

// Kết nối DB
connectDB();

// Định tuyến
app.use('/api/inventory', inventoryRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});