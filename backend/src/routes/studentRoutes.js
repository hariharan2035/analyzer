const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getProfileWithAnalysis
} = require('../controllers/studentController');

router.get('/profile', protect, getProfileWithAnalysis);

module.exports = router;

