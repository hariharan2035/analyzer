// Utility functions for grading and performance categorisation

// Map raw marks (0–100) to a simple letter grade and grade point
function marksToGradePoint(marks) {
  if (marks >= 90) return { gp: 10, grade: 'A+' };
  if (marks >= 80) return { gp: 9, grade: 'A' };
  if (marks >= 70) return { gp: 8, grade: 'B+' };
  if (marks >= 60) return { gp: 7, grade: 'B' };
  if (marks >= 50) return { gp: 6, grade: 'C' };
  if (marks >= 40) return { gp: 5, grade: 'D' };
  return { gp: 0, grade: 'F' };
}

// Calculate simple average from an array of numeric marks
function calculateAverageMarks(marksArray) {
  if (!marksArray.length) return 0;
  const total = marksArray.reduce((sum, val) => sum + val, 0);
  return parseFloat((total / marksArray.length).toFixed(2));
}

// School-style performance category based on average marks (0–100)
// Excellent / Good / Average / Needs Improvement
function getPerformanceCategory(averageMarks) {
  if (averageMarks >= 85) return 'Excellent';
  if (averageMarks >= 70) return 'Good';
  if (averageMarks >= 50) return 'Average';
  return 'Needs Improvement';
}

module.exports = {
  marksToGradePoint,
  calculateAverageMarks,
  getPerformanceCategory
};

