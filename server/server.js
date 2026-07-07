const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ override: true });

const { connectDB, sequelize } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const meetingRoutes = require('./routes/meetingRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Middlewares
app.use(cors({
  origin: '*', // Allow all origins in development, update for production
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static upload folders (optional, in case profiles are saved locally)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Simple check-in route
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'Server is running normally!' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/meetings', meetingRoutes);

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start Express Server
const startServer = async () => {
  try {
    // 1. Establish MySQL DB Connection
    await connectDB();

    // 2. Synchronize Sequelize Models (creates tables if they don't exist)
    console.log('Synchronizing database models...');
    await sequelize.sync({ force: false }); // Set to true only in development to drop & re-create tables
    console.log('Database tables successfully synchronized.');

    // 3. Listen on Port
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
