const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Reservation = require('../models/Reservation');

function ensureAdmin(req, res, next) {
  if (req.session.user && req.session.user.username === 'admin') {
    return next();
  }
  res.status(403).render('unauthorized', { message: 'Access Denied' });
}

router.get('/dashboard', ensureAdmin, async (req, res) => {
  const users = await User.find().lean();
  const reservations = await Reservation.find().populate('user').lean();

  const userData = users.map(u => {
    const userBookings = reservations.filter(r => r.user._id.equals(u._id));
    console.log('session:', req.session.user.id, '| user:', u._id.toString());
    return {
      ...u,
      isOnline: u._id.toString() === req.session.user.id?.toString(), // ✅ now reflects logged-in admin
      bookings: userBookings
    };
  });

  res.render('dashboard', { admin: req.session.user, users: userData });
});

router.post('/admin/delete-user/:id', ensureAdmin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Reservation.deleteMany({ user: req.params.id }); // optional: clean up their bookings too
    res.redirect('/dashboard');
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).send('Failed to delete user.');
  }
});

module.exports = router;
