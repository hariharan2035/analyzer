const express = require('express');
const router = express.Router();
const { protect, coeOnly } = require('../middleware/authMiddleware');
const coeController = require('../controllers/coeController');

const { addMarks, getMarks, updateMarks, deleteMarks, getDashboardStats } = coeController;

router.use(protect);
router.use(coeOnly);

router.post('/marks', addMarks);
router.get('/marks', getMarks);
router.put('/marks/:id', updateMarks);
router.delete('/marks/:id', deleteMarks);
router.get('/dashboard', getDashboardStats);
router.get('/students', coeController.getStudents);
router.put('/student-details/:id', coeController.updateStudentDetails);

module.exports = router;
