const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');

// remove reservations
router.post('/cancel-reservation/:id', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }

  try {
    await Reservation.deleteOne({ _id: req.params.id, user: req.session.user.id });
    res.redirect('/myreservations');
  } catch (err) {
    console.error('Error deleting reservation:', err);
    res.status(500).send('Error cancelling reservation');
  }
});

///////////////////////////////////////// [  Hotel  ] ////////////////////////////////////////////////////////
// Show hotel booking form
router.get('/hotel', (req, res) => {
  res.render('hotel', { user: req.session.user || null });
});

// Handle hotel booking submission
router.post('/book-hotel', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }

  const { hotelName, checkIn, checkOut, guests } = req.body;

  const reservation = new Reservation({
    user: req.session.user.id,
    type: 'Hotel',
    details: { hotelName, checkIn, checkOut, guests }
  });

  await reservation.save();
  res.redirect('/myreservations');
});

module.exports = router;
////////////////////////////////////////////////////////////////////////////////////////////////////////////////





///////////////////////////////////////// [  Airline Tickets  ] //////////////////////////////////////////////////
// Show airline booking form
router.get('/airline_tickets', (req, res) => {
  res.render('airline_tickets', { user: req.session.user || null });
});

// Handle airline booking form submission
router.post('/book-airline', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const { from, to, departureDate, returnDate, passengers } = req.body;

 const reservation = new Reservation({
  user: req.session.user.id,
  type: 'Airline',
  details: {
    from,
    to,
    departureDate: new Date(departureDate), // ✅ ensures valid date
returnDate: returnDate ? new Date(returnDate) : null,
    passengers
  }
});

  await reservation.save();
  res.redirect('/myreservations');
});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////





///////////////////////////////////////// [  Bus Tickets  ] //////////////////////////////////////////////////
// Show bus booking form
router.get('/bus_tickets', (req, res) => {
  res.render('bus_tickets', { user: req.session.user || null });
});

// Handle bus ticket booking submission
router.post('/book-bus', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const { from, to, travelDate, passengers, busOperator } = req.body;

  const reservation = new Reservation({
    user: req.session.user.id,
    type: 'Bus',
    details: {
      from,
      to,
      travelDate: new Date(travelDate),
      passengers,
      busOperator
    }
  });

  await reservation.save();
  res.redirect('/myreservations');
});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////







///////////////////////////////////////// [  airport transfer  ] //////////////////////////////////////////////////
// Show airport transfer booking form
router.get('/airport_transfer', (req, res) => {
  res.render('airport_transfer', { user: req.session.user || null });
});

// Handle airport transfer booking submission
router.post('/book-airport-transfer', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const { pickupLocation, dropoffLocation, pickupDate, passengers, vehicleType } = req.body;

  const reservation = new Reservation({
    user: req.session.user.id,
    type: 'AirportTransfer',
    details: {
      pickupLocation,
      dropoffLocation,
      pickupDate: new Date(pickupDate),
      passengers,
      vehicleType
    }
  });

  await reservation.save();
  res.redirect('/myreservations');
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////








//////////////////////////////////////////////// [  car rental  ] //////////////////////////////////////////////////
// Show car rental booking form
router.get('/car_rental', (req, res) => {
  res.render('car_rental', { user: req.session.user || null });
});

// Handle car rental booking submission
router.post('/book-car', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const { pickupLocation, dropoffLocation, rentalStart, rentalEnd, driverAge, carType } = req.body;

  const reservation = new Reservation({
    user: req.session.user.id,
    type: 'CarRental',
    details: {
      pickupLocation,
      dropoffLocation,
      rentalStart: new Date(rentalStart),
      rentalEnd: new Date(rentalEnd),
      driverAge,
      carType
    }
  });

  await reservation.save();
  res.redirect('/myreservations');
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////