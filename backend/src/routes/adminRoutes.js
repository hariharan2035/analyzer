const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  getAllStudents,
  createUser,
  getStudentById,
  updateStudent,
  deleteStudent,
  resetStudentPassword,
  updateStudentStatus,
  getPerformanceConfig,
  updatePerformanceConfig,
  getAnalyticsOverview,
  recalculateAnalytics
} = require('../controllers/adminController');

router.use(protect, adminOnly);

router.get('/students', getAllStudents);
router.post('/users', createUser);
router.get('/students/:id', getStudentById);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);
router.put('/students/:id/reset-password', resetStudentPassword);
router.put('/students/:id/status', updateStudentStatus);

router.get('/performance-config', getPerformanceConfig);
router.put('/performance-config', updatePerformanceConfig);

router.get('/analytics/overview', getAnalyticsOverview);
router.post('/analytics/recalculate', recalculateAnalytics);

module.exports = router;

