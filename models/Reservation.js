// models/Reservation.js
const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true }, // e.g., 'Hotel'
  details: {
    // hotel
    hotelName: String,
    checkIn: Date,
    checkOut: Date,
    guests: Number,

    // airline tickets
    from: String,
    to: String,
    departureDate: Date,
    returnDate: Date,
    passengers: Number,

    // Bus tickets
     from: String,
     to: String,
     travelDate: Date,
    passengers: Number,
    busOperator: String,

    // Airport transfer
    pickupLocation: String,
    dropoffLocation: String,
    pickupDate: Date,
    passengers: Number,
    vehicleType: String,


    // Car rental
    pickupLocation: String,
    dropoffLocation: String,
    rentalStart: Date,
    rentalEnd: Date,
    driverAge: Number,
    carType: String

    
  },
  bookedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Reservation', reservationSchema);