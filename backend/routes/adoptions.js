const express = require('express');
const Adoption = require('../models/Adoption');
const Pet = require('../models/Pet');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Apply for adoption
router.post('/', auth, async (req, res) => {
  try {
    const { petId, notes } = req.body;

    // Check if pet exists and is available
    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }

    if (pet.status !== 'available') {
      return res.status(400).json({ message: 'Pet is not available for adoption' });
    }

    // Check if user already applied for this pet
    const existingApplication = await Adoption.findOne({
      pet: petId,
      adopter: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this pet' });
    }

    // Create adoption application
    const adoption = new Adoption({
      pet: petId,
      adopter: req.user._id,
      shelter: pet.postedBy,
      notes,
      adoptionFee: pet.adoptionFee
    });

    await adoption.save();

    // Update pet status to pending
    await Pet.findByIdAndUpdate(petId, { status: 'pending' });

    await adoption.populate([
      { path: 'pet', select: 'name species breed images' },
      { path: 'adopter', select: 'name email phone' },
      { path: 'shelter', select: 'name email phone' }
    ]);

    res.status(201).json({
      message: 'Adoption application submitted successfully',
      adoption
    });
  } catch (error) {
    console.error('Create adoption error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get adoption applications (for shelter owners and admins)
router.get('/shelter', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { shelter: req.user._id };
    if (status) query.status = status;

    const adoptions = await Adoption.find(query)
      .populate('pet', 'name species breed images')
      .populate('adopter', 'name email phone address')
      .sort({ applicationDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Adoption.countDocuments(query);

    res.json({
      adoptions,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get shelter adoptions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get adoption applications by user
router.get('/user', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { adopter: req.user._id };
    if (status) query.status = status;

    const adoptions = await Adoption.find(query)
      .populate('pet', 'name species breed images')
      .populate('shelter', 'name email phone')
      .sort({ applicationDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Adoption.countDocuments(query);

    res.json({
      adoptions,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get user adoptions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single adoption
router.get('/:id', auth, async (req, res) => {
  try {
    const adoption = await Adoption.findById(req.params.id)
      .populate('pet')
      .populate('adopter', 'name email phone address')
      .populate('shelter', 'name email phone');

    if (!adoption) {
      return res.status(404).json({ message: 'Adoption not found' });
    }

    // Check if user has access to this adoption
    if (adoption.adopter._id.toString() !== req.user._id.toString() &&
        adoption.shelter._id.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this adoption' });
    }

    res.json(adoption);
  } catch (error) {
    console.error('Get adoption error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update adoption status (shelter owners and admins only)
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status, rejectionReason, notes } = req.body;

    const adoption = await Adoption.findById(req.params.id);
    if (!adoption) {
      return res.status(404).json({ message: 'Adoption not found' });
    }

    // Check if user is shelter owner or admin
    if (adoption.shelter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this adoption' });
    }

    const updateData = { 
      status,
      reviewDate: new Date()
    };

    if (notes) updateData.notes = notes;
    if (rejectionReason) updateData.rejectionReason = rejectionReason;
    if (status === 'completed') {
      updateData.completionDate = new Date();
    }

    const updatedAdoption = await Adoption.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate([
      { path: 'pet', select: 'name species breed images' },
      { path: 'adopter', select: 'name email phone' },
      { path: 'shelter', select: 'name email phone' }
    ]);

    // Update pet status based on adoption status
    if (status === 'approved' || status === 'completed') {
      await Pet.findByIdAndUpdate(adoption.pet, { 
        status: 'adopted',
        adoptedBy: adoption.adopter,
        adoptionDate: status === 'completed' ? new Date() : null
      });
    } else if (status === 'rejected') {
      await Pet.findByIdAndUpdate(adoption.pet, { status: 'available' });
    }

    res.json({
      message: 'Adoption status updated successfully',
      adoption: updatedAdoption
    });
  } catch (error) {
    console.error('Update adoption status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Schedule home visit
router.put('/:id/home-visit', auth, async (req, res) => {
  try {
    const { scheduledDate, notes } = req.body;

    const adoption = await Adoption.findById(req.params.id);
    if (!adoption) {
      return res.status(404).json({ message: 'Adoption not found' });
    }

    // Check if user is shelter owner or admin
    if (adoption.shelter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to schedule home visit' });
    }

    const updatedAdoption = await Adoption.findByIdAndUpdate(
      req.params.id,
      { 
        homeVisitScheduled: new Date(scheduledDate),
        homeVisitNotes: notes
      },
      { new: true }
    ).populate([
      { path: 'pet', select: 'name species breed images' },
      { path: 'adopter', select: 'name email phone' },
      { path: 'shelter', select: 'name email phone' }
    ]);

    res.json({
      message: 'Home visit scheduled successfully',
      adoption: updatedAdoption
    });
  } catch (error) {
    console.error('Schedule home visit error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Complete home visit
router.put('/:id/home-visit/complete', auth, async (req, res) => {
  try {
    const { completed, notes } = req.body;

    const adoption = await Adoption.findById(req.params.id);
    if (!adoption) {
      return res.status(404).json({ message: 'Adoption not found' });
    }

    // Check if user is shelter owner or admin
    if (adoption.shelter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to complete home visit' });
    }

    const updatedAdoption = await Adoption.findByIdAndUpdate(
      req.params.id,
      { 
        homeVisitCompleted: completed,
        homeVisitNotes: notes
      },
      { new: true }
    ).populate([
      { path: 'pet', select: 'name species breed images' },
      { path: 'adopter', select: 'name email phone' },
      { path: 'shelter', select: 'name email phone' }
    ]);

    res.json({
      message: 'Home visit completed successfully',
      adoption: updatedAdoption
    });
  } catch (error) {
    console.error('Complete home visit error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
