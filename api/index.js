const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = require('../backend/db/db');
const postRoutes = require('../backend/routes/postRoutes');
const authRoutes = require('../backend/routes/authRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use(async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      await connectDB();
    } catch (err) {
      console.error('Serverless DB connection error:', err.message);
      return res.status(500).json({ message: 'Database connection failed', error: err.message });
    }
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

app.get('/api', (req, res) => {
  res.json({ message: 'Blog Post Manager API is running on Vercel!' });
});

module.exports = app;
