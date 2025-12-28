const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoose = require('mongoose');
const path = require('path');
const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/bookings');
const dashboardRoutes = require('./routes/dashboard');
require('dotenv').config();
const documentRoutes = require('./routes/documents');


const app = express(); // ✅ Define app before usage

// Connect to MongoDB
mongoose.connect('mongodb+srv://nowhi362:1234@cluster0.0nnlvay.mongodb.net/auth-db?retryWrites=true&w=majority&appName=Cluster0', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json()); // raw JSON (Postman, frontend SPA)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Session management (must come before any route that uses req.session)
app.use(session({
  secret: 'travel_secret_key',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: 'mongodb+srv://nowhi362:1234@cluster0.0nnlvay.mongodb.net/auth-db?retryWrites=true&w=majority&appName=Cluster0'
  })
}));

// Routes
app.get('/', (req, res) => res.redirect('/index'));
app.use('/', authRoutes);       // login, register, index, etc.
app.use('/', bookingRoutes);    // hotel, airline, etc.
app.use('/', dashboardRoutes);  // admin dashboard
app.use('/', documentRoutes);

// Static asset folder (uploads)
app.use('/uploads', express.static('public/uploads'));

// Start server (should be last)
app.listen(3000, () => console.log('Server running on http://localhost:3000'));