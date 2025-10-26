const express = require('express');
const multer = require('multer');
const path = require('path');
const Pet = require('../models/Pet');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all pets with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      species,
      location,
      minAge,
      maxAge,
      gender,
      size,
      status = 'available',
      search
    } = req.query;

    const query = { status };

    // Add filters
    if (species) query.species = species;
    if (location) {
      query['location.city'] = new RegExp(location, 'i');
    }
    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = parseInt(minAge);
      if (maxAge) query.age.$lte = parseInt(maxAge);
    }
    if (gender) query.gender = gender;
    if (size) query.size = size;

    // Add search functionality
    if (search) {
      query.$text = { $search: search };
    }

    const pets = await Pet.find(query)
      .populate('postedBy', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Pet.countDocuments(query);

    res.json({
      pets,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get pets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single pet
router.get('/:id', async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id)
      .populate('postedBy', 'name email phone')
      .populate('adoptedBy', 'name email');

    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }

    res.json(pet);
  } catch (error) {
    console.error('Get pet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new pet (authenticated users only)
router.post('/', auth, upload.array('images', 5), async (req, res) => {
  try {
    const {
      name,
      species,
      breed,
      age,
      ageUnit,
      gender,
      size,
      color,
      description,
      healthStatus,
      vaccinationStatus,
      spayedNeutered,
      microchipped,
      adoptionFee,
      location,
      contactInfo
    } = req.body;

    // Handle uploaded images
    const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    const pet = new Pet({
      name,
      species,
      breed,
      age: parseInt(age),
      ageUnit,
      gender,
      size,
      color,
      description,
      images,
      healthStatus,
      vaccinationStatus,
      spayedNeutered: spayedNeutered === 'true',
      microchipped: microchipped === 'true',
      adoptionFee: parseFloat(adoptionFee),
      location: JSON.parse(location),
      contactInfo: JSON.parse(contactInfo),
      postedBy: req.user._id
    });

    await pet.save();
    await pet.populate('postedBy', 'name email phone');

    res.status(201).json({
      message: 'Pet created successfully',
      pet
    });
  } catch (error) {
    console.error('Create pet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update pet (only by owner or admin)
router.put('/:id', auth, upload.array('images', 5), async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }

    // Check if user is owner or admin
    if (pet.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this pet' });
    }

    const updateData = { ...req.body };
    
    // Handle new images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/${file.filename}`);
      updateData.images = [...pet.images, ...newImages];
    }

    // Parse JSON fields
    if (updateData.location) {
      updateData.location = JSON.parse(updateData.location);
    }
    if (updateData.contactInfo) {
      updateData.contactInfo = JSON.parse(updateData.contactInfo);
    }

    const updatedPet = await Pet.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('postedBy', 'name email phone');

    res.json({
      message: 'Pet updated successfully',
      pet: updatedPet
    });
  } catch (error) {
    console.error('Update pet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete pet (only by owner or admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }

    // Check if user is owner or admin
    if (pet.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this pet' });
    }

    await Pet.findByIdAndDelete(req.params.id);

    res.json({ message: 'Pet deleted successfully' });
  } catch (error) {
    console.error('Delete pet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pets posted by user
router.get('/user/:userId', async (req, res) => {
  try {
    const pets = await Pet.find({ postedBy: req.params.userId })
      .populate('postedBy', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(pets);
  } catch (error) {
    console.error('Get user pets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
