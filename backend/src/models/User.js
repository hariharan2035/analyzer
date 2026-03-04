const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');



const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin', 'coe', 'teacher'], default: 'student' },

    // Student-only fields
    rollNumber: { type: String },
    standard: { type: String, required: function () { return this.role === 'student'; } }, // Class/Grade
    section: { type: String }, // e.g., 'A', 'B'
    address: { type: String, default: 'Address not provided' },
    group: {
      type: String,
      enum: ['Computer Science', 'Biology', 'Commerce'],
      required: function () { return this.role === 'student' && (this.standard === '11' || this.standard === '12'); }
    },

    // Account status
    isActive: { type: Boolean, default: true },

    // Overall Performance (Calculated from ExamRecords)
    overallPercentage: { type: Number, default: 0 },
    overallGrade: { type: String, default: 'N/A' }, // e.g., 'A', 'B'
    attendancePercentage: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// Hash password before save
// In Mongoose 9+, async pre hooks should not use `next`
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Password compare method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

