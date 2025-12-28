const express = require('express');
const router = express.Router();         
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Reservation = require('../models/Reservation');
const Document = require('../models/Document');


// Home routes
router.get('/index', (req, res) => res.render('index', { user: req.session.user || null }));
router.get('/about_us', (req, res) => res.render('about_us', { user: req.session.user || null }));
router.get('/support', (req, res) => res.render('support', { user: req.session.user || null }));
router.get('/promotion', (req, res) => res.render('promotion', { user: req.session.user || null }));

// Reservations
// router.get('/myreservations', async (req, res) => {
//   if (!req.session.user) {
//     return res.render('myreservations', { user: null, reservations: [] });
//   }

//   const reservations = await Reservation.find({ user: req.session.user.id }).sort({ bookedAt: -1 });
//   res.render('myreservations', { user: req.session.user, reservations });
// });

// show document
router.get('/myreservations', async (req, res) => {
  const reservations = req.session.user
    ? await Reservation.find({ user: req.session.user.id })
    : [];

  const docs = await Document.find().sort({ createdAt: -1 });

  res.render('myreservations', {
    user: req.session.user || null,
    reservations,
    docs // 🔥 BẮT BUỘC
  });
});

// Logout
router.post('/logout', async (req, res) => {
  if (req.session.user) {
    await User.updateOne({ _id: req.session.user.id }, { isOnline: false });
  }

  req.session.destroy(() => res.redirect('/login'));
});

// Login
router.get('/login', (req, res) => res.render('login', { error: null }));

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) return res.render('login', { error: 'Invalid username or password' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.render('login', { error: 'Invalid username or password' });

    // Mark user as online
    await User.updateOne({ _id: user._id }, { isOnline: true });

    req.session.user = {
      id: user._id,
      fullname: user.fullname,
      username: user.username,
      email: user.email
    };

    res.redirect('/index');
  } catch (err) {
    console.error("Login error:", err);
    res.render('login', { error: 'Something went wrong. Try again.' });
  }
});

// Registration
router.get('/register', (req, res) => res.render('register', { error: null }));

router.post('/register', async (req, res) => {
  const { fullname, username, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.render('register', { error: "Username already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ fullname, username, email, password: hashedPassword });
    await user.save();

    res.redirect('/login');
  } catch (err) {
    console.error("Registration error:", err);
    res.render('register', { error: "Something went wrong. Try again." });
  }
});

// Admin-only Dashboard
router.get('/dashboard', async (req, res) => {
  if (!req.session.user || req.session.user.username !== 'admin') {
    return res.status(403).render('unauthorized', { message: 'Access Denied' });
  }

  try {
    const users = await User.find().lean();
    const reservations = await Reservation.find().populate('user').lean();

    const userData = users.map(user => {
      const bookings = reservations.filter(r => r.user._id.equals(user._id));
      return {
        ...user,
        bookings // isOnline now comes from database directly
      };
    });

    res.render('dashboard', {
      admin: req.session.user,
      users: userData
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).send('Failed to load dashboard.');
  }
});


// api

// API LOGIN
// real login
router.post('/api/login', async (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ message: 'Missing username or password' });
  }

  const user = await User.findOne({ username });
  if (!user) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  // ✅ SET SESSION → LOGIN THẬT
  req.session.user = {
    id: user._id,
    fullname: user.fullname,
    username: user.username,
    email: user.email
  };

  await User.updateOne({ _id: user._id }, { isOnline: true });

  return res.status(200).json({
    message: 'Login successful',
    user: {
      id: user._id,
      username: user.username,
      role: user.username === 'admin' ? 'admin' : 'user'
    }
  });
});


// fake login
// router.post('/api/login', async (req, res) => {
//   const { username, password } = req.body || {};

//   const user = await User.findOne({ username });
//   if (!user) {
//     return res.status(401).json({ message: 'Invalid username or password' });
//   }

//   const match = await bcrypt.compare(password, user.password);
//   if (!match) {
//     return res.status(401).json({ message: 'Invalid username or password' });
//   }

//   res.status(200).json({
//     message: 'Login successful',
//     user: {
//       id: user._id,
//       username: user.username
//     }
//   });
// });


// who am i 
// API WHOAMI - kiểm tra đang đăng nhập tài khoản nào
// GET - đúng REST
router.get('/api/whoami', (req, res) => {
  if (!req.session || !req.session.user) {
    return res.status(200).json({ authenticated: false });
  }
  res.json({
    authenticated: true,
    user: req.session.user
  });
});

// POST - demo / tránh cache
router.post('/api/whoami', (req, res) => {
  if (!req.session || !req.session.user) {
    return res.status(200).json({ authenticated: false });
  }
  res.json({
    authenticated: true,
    user: req.session.user
  });
});



// API REGISTER
router.post('/api/register', async (req, res) => {
  const { fullname, username, email, password } = req.body || {};

  // Validate input
  if (!fullname || !username || !email || !password) {
    return res.status(400).json({
      message: 'Missing required fields'
    });
  }

  try {
    // Check existing user
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({
        message: 'Username already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      fullname,
      username,
      email,
      password: hashedPassword
    });

    await user.save();

    return res.status(201).json({
      message: 'Register successful',
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    });
  } catch (err) {
    console.error('API Register error:', err);
    return res.status(500).json({
      message: 'Server error'
    });
  }
});

module.exports = router;