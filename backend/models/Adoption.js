const mongoose = require('mongoose');

const adoptionSchema = new mongoose.Schema({
  pet: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pet',
    required: true
  },
  adopter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  shelter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending'
  },
  applicationDate: {
    type: Date,
    default: Date.now
  },
  reviewDate: {
    type: Date
  },
  completionDate: {
    type: Date
  },
  notes: {
    type: String,
    maxlength: 1000
  },
  rejectionReason: {
    type: String,
    maxlength: 500
  },
  adoptionFee: {
    type: Number,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  documents: [{
    type: String,
    description: String
  }],
  homeVisitScheduled: {
    type: Date
  },
  homeVisitCompleted: {
    type: Boolean,
    default: false
  },
  homeVisitNotes: {
    type: String,
    maxlength: 1000
  }
}, {
  timestamps: true
});

// Index for efficient queries
adoptionSchema.index({ pet: 1, adopter: 1 });
adoptionSchema.index({ status: 1, applicationDate: -1 });

module.exports = mongoose.model('Adoption', adoptionSchema);
