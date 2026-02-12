const mongoose = require('mongoose');

const examRecordSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    standard: { type: String, required: true }, // Class at the time of exam

    subjectName: { type: String, required: true },
    marks: { type: Number, required: true, min: 0, max: 100 },

    examType: {
      type: String,
      enum: ['Quarterly', 'Half-Yearly', 'Annual'],
      required: true
    },

    academicYear: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExamRecord', examRecordSchema);

