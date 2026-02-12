const User = require('../models/User');
const { getPerformanceConfig, updatePerformanceConfig } = require('../utils/gradeUtils');

// GET /api/admin/students
exports.getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/admin/students
// POST /api/admin/students
exports.createStudent = async (req, res) => {
  try {
    const { fullName, email, password, rollNumber, standard, section, group } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const student = await User.create({
      fullName,
      email,
      password,
      role: 'student',
      rollNumber,
      standard,
      section,
      group
    });

    res.status(201).json({
      _id: student._id,
      fullName: student.fullName,
      email: student.email,
      rollNumber: student.rollNumber,
      standard: student.standard,
      section: student.section,
      group: student.group,
      isActive: student.isActive
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/admin/students/:id
exports.getStudentById = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' }).select(
      '-password'
    );
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/admin/students/:id
exports.updateStudent = async (req, res) => {
  try {
    const updates = req.body;
    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
      updates,
      { new: true }
    ).select('-password');

    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/admin/students/:id/reset-password
exports.resetStudentPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 4) {
      return res.status(400).json({ message: 'New password must be at least 4 characters' });
    }

    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    student.password = newPassword;
    await student.save();

    res.json({ message: 'Student password reset successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/admin/students/:id/status
exports.updateStudentStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
      { isActive },
      { new: true }
    ).select('-password');

    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /api/admin/students/:id
exports.deleteStudent = async (req, res) => {
  try {
    const student = await User.findOneAndDelete({ _id: req.params.id, role: 'student' });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/admin/performance-config
exports.getPerformanceConfig = (req, res) => {
  res.json({ message: "Performance config not available in this version" });
};

// PUT /api/admin/performance-config
exports.updatePerformanceConfig = (req, res) => {
  res.json({ message: "Performance config not available in this version" });
};


// GET /api/admin/analytics/overview
exports.getAnalyticsOverview = async (req, res) => {
  try {
    const ExamRecord = require('../models/ExamRecord');

    const students = await User.find({ role: 'student' });
    const totalStudents = students.length;

    // School-wide average marks
    const allRecords = await ExamRecord.find();
    const totalMarks = allRecords.reduce((sum, r) => sum + r.marks, 0);
    const averageMarks = allRecords.length > 0 ? (totalMarks / allRecords.length).toFixed(2) : 0;

    // --- Per-Standard Analytics ---
    // 1. Group students by standard
    const studentsByStandard = {};
    students.forEach(student => {
      if (!studentsByStandard[student.standard]) {
        studentsByStandard[student.standard] = [];
      }
      studentsByStandard[student.standard].push(student);
    });

    const standardsData = {};

    // 2. Calculate stats for each standard
    for (const standard of Object.keys(studentsByStandard)) {
      const stdStudents = studentsByStandard[standard];
      const studentIds = stdStudents.map(s => s._id);

      // Get records for these students
      const stdRecords = await ExamRecord.find({ student: { $in: studentIds } });

      const stdTotalMarks = stdRecords.reduce((sum, r) => sum + r.marks, 0);
      const stdAvgMarks = stdRecords.length > 0 ? (stdTotalMarks / stdRecords.length).toFixed(2) : 0;

      // Subject-wise Pass/Fail
      const subjectsPassed = stdRecords.filter(r => r.marks >= 35).length;
      const subjectsFailed = stdRecords.filter(r => r.marks < 35).length;

      // Student-wise Pass/Fail
      let studentsPassed = 0;
      let studentsFailed = 0;

      for (const student of stdStudents) {
        const myRecords = stdRecords.filter(r => r.student.toString() === student._id.toString());
        if (myRecords.length === 0) continue; // Skip students with no records

        const hasFailure = myRecords.some(r => r.marks < 35);
        if (hasFailure) {
          studentsFailed++;
        } else {
          studentsPassed++;
        }
      }

      standardsData[standard] = {
        standard,
        totalStudents: stdStudents.length,
        averageMarks: stdAvgMarks,
        subjectsPassed,
        subjectsFailed,
        studentsPassed,
        studentsFailed
      };
    }

    // Top Performers (Global)
    const studentPerformance = await ExamRecord.aggregate([
      { $group: { _id: '$student', avgMarks: { $avg: '$marks' }, name: { $first: '$studentName' } } },
      { $sort: { avgMarks: -1 } },
      { $limit: 5 }
    ]);

    const topPerformers = studentPerformance.map(s => ({
      id: s._id,
      fullName: s.name,
      avgMarks: s.avgMarks.toFixed(2)
    }));

    // Global Pass/Fail (Subject-wise)
    const passedCount = allRecords.filter(r => r.marks >= 35).length;
    const failedCount = allRecords.filter(r => r.marks < 35).length;

    res.json({
      totalStudents,
      averageMarks,
      performanceByStandard: standardsData, // Detailed per-standard data
      topPerformers,
      passFailCurrentRatio: { passed: passedCount, failed: failedCount }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

