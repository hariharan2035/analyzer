const ExamRecord = require('../models/ExamRecord');
const User = require('../models/User');
const { marksToGradePoint } = require('../utils/gradeUtils');

// Helper to recalculate student's overall stats
const recalculateStudentPerformance = async (studentId) => {
    try {
        const records = await ExamRecord.find({ student: studentId });

        if (records.length === 0) {
            await User.findByIdAndUpdate(studentId, {
                overallPercentage: 0,
                overallGrade: 'N/A'
            });
            return;
        }

        const totalMarks = records.reduce((sum, r) => sum + r.marks, 0);
        const overallPercentage = (totalMarks / records.length).toFixed(2);

        // Determine Overall Grade based on percentage
        let overallGrade = 'F';
        if (overallPercentage >= 90) overallGrade = 'A+';
        else if (overallPercentage >= 80) overallGrade = 'A';
        else if (overallPercentage >= 70) overallGrade = 'B+';
        else if (overallPercentage >= 60) overallGrade = 'B';
        else if (overallPercentage >= 50) overallGrade = 'C';
        else if (overallPercentage >= 40) overallGrade = 'D';

        await User.findByIdAndUpdate(studentId, {
            overallPercentage,
            overallGrade
        });
    } catch (err) {
        console.error('Error recalculating performance:', err);
    }
};

// @desc    Add marks for a student
// @route   POST /api/coe/marks
// @access  Private (COE only)
exports.addMarks = async (req, res) => {
    try {
        const { studentId, subjectName, marks, examType, academicYear } = req.body;

        const student = await User.findById(studentId);
        if (!student || student.role !== 'student') {
            return res.status(404).json({ message: 'Student not found' });
        }

        const examRecord = await ExamRecord.create({
            student: studentId,
            studentName: student.fullName,
            standard: student.standard,
            subjectName,
            marks,
            examType,
            academicYear
        });

        // Recalculate performance
        await recalculateStudentPerformance(studentId);

        res.status(201).json(examRecord);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all marks with filters
// @route   GET /api/coe/marks
// @access  Private (COE only)
exports.getMarks = async (req, res) => {
    try {
        const { standard, examType, academicYear, studentName } = req.query;
        const query = {};

        if (standard) query.standard = standard;
        if (examType) query.examType = examType;
        if (academicYear) query.academicYear = academicYear;
        if (studentName) query.studentName = { $regex: studentName, $options: 'i' };

        const records = await ExamRecord.find(query).sort({ createdAt: -1 });
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update marks
// @route   PUT /api/coe/marks/:id
// @access  Private (COE only)
exports.updateMarks = async (req, res) => {
    try {
        const { marks, subjectName } = req.body;
        const record = await ExamRecord.findById(req.params.id);

        if (!record) {
            return res.status(404).json({ message: 'Record not found' });
        }

        record.marks = marks || record.marks;
        record.subjectName = subjectName || record.subjectName;
        await record.save();

        // Recalculate performance
        await recalculateStudentPerformance(record.student);

        res.json(record);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete marks record
// @route   DELETE /api/coe/marks/:id
// @access  Private (COE only)
exports.deleteMarks = async (req, res) => {
    try {
        const record = await ExamRecord.findById(req.params.id);
        if (!record) {
            return res.status(404).json({ message: 'Record not found' });
        }

        const studentId = record.student;
        await record.deleteOne();

        // Recalculate performance
        await recalculateStudentPerformance(studentId);

        res.json({ message: 'Record removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Dashboard Stats for COE
// @route   GET /api/coe/dashboard
// @access  Private (COE only)
exports.getDashboardStats = async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalRecords = await ExamRecord.countDocuments();

        // Group by Exam Type to show distribution
        const recordsByExam = await ExamRecord.aggregate([
            { $group: { _id: '$examType', count: { $sum: 1 } } }
        ]);

        res.json({
            totalStudents,
            totalRecords,
            recordsByExam
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update student details (address and attendance)
// @route   PUT /api/coe/student-details/:id
// @access  Private (COE only)
exports.updateStudentDetails = async (req, res) => {
    try {
        const { attendancePercentage, address } = req.body;
        const student = await User.findByIdAndUpdate(
            req.params.id,
            { attendancePercentage, address },
            { new: true, runValidators: true }
        );

        if (!student || student.role !== 'student') {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.json({ message: 'Student details updated successfully', student });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all students for selection
// @route   GET /api/coe/students
// @access  Private (COE only)
exports.getStudents = async (req, res) => {
    try {
        const students = await User.find({ role: 'student' })
            .select('_id fullName rollNumber standard group attendancePercentage address')
            .sort({ standard: 1, fullName: 1 });
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
