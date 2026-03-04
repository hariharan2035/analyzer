const User = require('../models/User');
const { marksToGradePoint, calculateGPA, getPerformanceStatus } = require('../utils/gradeUtils');



// GET /api/student/profile
// GET /api/student/profile
// GET /api/student/profile
exports.getProfileWithAnalysis = async (req, res) => {
  try {
    const student = await User.findById(req.user._id).select('-password');
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Fetch marks for this student
    const ExamRecord = require('../models/ExamRecord');
    const examRecords = await ExamRecord.find({ student: student._id });

    // Identify weak subjects (e.g., < 50 marks)
    const weakSubjects = examRecords.filter(r => r.marks < 50).map(r => ({
      subjectName: r.subjectName,
      marks: r.marks,
      examType: r.examType,
      standard: r.standard
    }));

    res.json({
      student: {
        _id: student._id,
        fullName: student.fullName,
        email: student.email,
        rollNumber: student.rollNumber,
        standard: student.standard,
        section: student.section,
        address: student.address,
        overallPercentage: student.overallPercentage,
        overallGrade: student.overallGrade,
        attendancePercentage: student.attendancePercentage,
        examRecords // Including raw records for frontend to process/display
      },
      weakSubjects
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

