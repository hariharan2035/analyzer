const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  getAllStudents,
  createStudent,
  getStudentById,
  updateStudent,
  deleteStudent,
  resetStudentPassword,
  updateStudentStatus,
  getPerformanceConfig,
  updatePerformanceConfig,
  getAnalyticsOverview
} = require('../controllers/adminController');

router.use(protect, adminOnly);

router.get('/students', getAllStudents);
router.post('/students', createStudent);
router.get('/students/:id', getStudentById);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);
router.put('/students/:id/reset-password', resetStudentPassword);
router.put('/students/:id/status', updateStudentStatus);

router.get('/performance-config', getPerformanceConfig);
router.put('/performance-config', updatePerformanceConfig);

router.get('/analytics/overview', getAnalyticsOverview);

module.exports = router;

