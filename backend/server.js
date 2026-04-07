const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const { User, Item, Claim } = require('./models');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Multer Upload Setup (Memory Storage)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// JWT Auth Middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, name }
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// =======================
// AUTH ROUTES
// =======================

// Register
app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    user = new User({ name, email, password });
    await user.save();

    const token = jwt.sign({ id: user._id, name: user.name }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, name: user.name }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =======================
// ITEM ROUTES
// =======================

// Create Item
app.post('/items', auth, upload.single('image'), async (req, res) => {
  try {
    const { title, description, tags, status } = req.body;
    let imageUrl = '';
    
    // Convert memory buffer to Base64 string for Mongo DB
    if (req.file) {
      const base64Data = req.file.buffer.toString('base64');
      imageUrl = `data:${req.file.mimetype};base64,${base64Data}`;
    }

    // Attempt to parse tags if it came across as a stringified list or CSV
    let parsedTags = [];
    if (tags) {
      parsedTags = typeof tags === 'string' ? tags.split(',').map(tag => tag.trim()) : tags;
    }

    const item = new Item({
      title,
      description,
      image: imageUrl,
      tags: parsedTags,
      status: status.toLowerCase(),
      user: req.user.id
    });

    await item.save();
    
    // Provide user explicitly so frontend can show correctly immediately
    const populatedItem = await Item.findById(item._id).populate('user', 'name');
    res.status(201).json(populatedItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all items (with optional search)
app.get('/items', async (req, res) => {
  try {
    const { search, status } = req.query;
    let query = {};
    
    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } }
        ]
      };
    }
    
    if (status) { // e.g. ?status=lost
        query.status = status;
    }
    
    const items = await Item.find(query).populate('user', 'name').sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single item
app.get('/items/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('user', 'name');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete item
app.delete('/items/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    // Ensure the logged in user is the owner of the item
    if (item.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to delete' });
    }

    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =======================
// CLAIM ROUTES
// =======================

// Create claim
app.post('/claim', auth, async (req, res) => {
  try {
    const { itemId, message } = req.body;
    
    const claim = new Claim({
      itemId,
      userId: req.user.id,
      message
    });
    
    await claim.save();
    
    const populatedClaim = await Claim.findById(claim._id).populate('itemId').populate('userId', 'name');
    res.status(201).json(populatedClaim);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// View all claims (ideally should be filtered by user, but strictly matching spec: "GET /claims (view all claims)")
app.get('/claims', async (req, res) => {
  try {
    const claims = await Claim.find().populate('itemId', 'title image status').populate('userId', 'name email').sort({ createdAt: -1 });
    res.json(claims);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
