const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  species: {
    type: String,
    required: true,
    enum: ['dog', 'cat', 'bird', 'rabbit', 'hamster', 'fish', 'other']
  },
  breed: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    required: true,
    min: 0
  },
  ageUnit: {
    type: String,
    enum: ['months', 'years'],
    default: 'months'
  },
  gender: {
    type: String,
    required: true,
    enum: ['male', 'female']
  },
  size: {
    type: String,
    required: true,
    enum: ['small', 'medium', 'large']
  },
  color: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  images: [{
    type: String,
    required: true
  }],
  healthStatus: {
    type: String,
    enum: ['healthy', 'needs-medication', 'special-needs'],
    default: 'healthy'
  },
  vaccinationStatus: {
    type: String,
    enum: ['up-to-date', 'partial', 'not-vaccinated'],
    default: 'not-vaccinated'
  },
  spayedNeutered: {
    type: Boolean,
    default: false
  },
  microchipped: {
    type: Boolean,
    default: false
  },
  adoptionFee: {
    type: Number,
    required: true,
    min: 0
  },
  location: {
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    }
  },
  contactInfo: {
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['available', 'pending', 'adopted'],
    default: 'available'
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  adoptedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  adoptionDate: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for search functionality
petSchema.index({ name: 'text', description: 'text', breed: 'text' });
petSchema.index({ species: 1, location: 1, status: 1 });

module.exports = mongoose.model('Pet', petSchema);
