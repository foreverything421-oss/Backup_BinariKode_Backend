const { QUESTION_STATUS, VISIBILITY_SCOPE } = require('../utils/constants');

/**
 * Builds a MongoDB filter object enforcing question visibility rules for students.
 *
 * Rules:
 * 1. Must be published.
 * 2. Cannot be an assessment-only question (hidden from practice catalog).
 * 3. Scoped by visibility:
 *    - 'college' -> all students in the college can see it (unless cross-dept practice is disabled).
 *    - 'department' -> only students whose home department matches question.departmentId.
 *    - 'selected_departments' -> only students whose department is in question.visibility.departmentIds.
 *    - 'private' -> hidden from all students.
 *
 * @param {Object} student - req.user (role: 'student', departmentId)
 * @param {Object} collegeSettings - req.tenant?.settings
 * @returns {Object} MongoDB query filter
 */
function buildStudentQuestionFilter(student, collegeSettings = {}) {
  const allowCrossDept = collegeSettings.allowCrossDeptPractice !== false;
  const studentDeptId = student ? student.departmentId : null;

  const baseFilter = {
    status: QUESTION_STATUS.PUBLISHED,
    isAssessmentOnly: { $ne: true },
    'learning.pool': { $nin: ['reserved_assessment', 'private_teacher'] },
  };

  // If college policy strictly prohibits cross-department practice
  if (!allowCrossDept && studentDeptId) {
    return {
      ...baseFilter,
      departmentId: studentDeptId,
      'visibility.scope': { $in: [VISIBILITY_SCOPE.COLLEGE, VISIBILITY_SCOPE.DEPARTMENT] },
    };
  }

  // If student has an assigned department
  if (studentDeptId) {
    return {
      ...baseFilter,
      $or: [
        { 'visibility.scope': VISIBILITY_SCOPE.COLLEGE },
        {
          'visibility.scope': VISIBILITY_SCOPE.DEPARTMENT,
          departmentId: studentDeptId,
        },
        {
          'visibility.scope': VISIBILITY_SCOPE.SELECTED_DEPARTMENTS,
          'visibility.departmentIds': studentDeptId,
        },
      ],
    };
  }

  // Student has no department assigned yet -> can only see college-wide questions
  return {
    ...baseFilter,
    'visibility.scope': VISIBILITY_SCOPE.COLLEGE,
  };
}

/**
 * Pure policy function to evaluate visibility of a single question document.
 *
 * @param {Object} question
 * @param {Object} student
 * @param {Object} collegeSettings
 * @returns {boolean}
 */
function canStudentSeeQuestion(question, student, collegeSettings = {}) {
  if (!question || !student) return false;

  // Must be published and not hidden for assessment
  if (question.status !== QUESTION_STATUS.PUBLISHED || question.isAssessmentOnly ||
    ['reserved_assessment', 'private_teacher'].includes(question.learning?.pool)) {
    return false;
  }

  const allowCrossDept = collegeSettings.allowCrossDeptPractice !== false;
  const studentDeptId = student.departmentId ? student.departmentId.toString() : null;
  const questionDeptId = question.departmentId ? question.departmentId.toString() : null;
  const scope = question.visibility?.scope || VISIBILITY_SCOPE.COLLEGE;

  if (scope === VISIBILITY_SCOPE.PRIVATE) {
    return false;
  }

  // If cross-department practice is disabled and departments don't match
  if (!allowCrossDept && studentDeptId) {
    return studentDeptId === questionDeptId &&
      [VISIBILITY_SCOPE.COLLEGE, VISIBILITY_SCOPE.DEPARTMENT].includes(scope);
  }

  if (scope === VISIBILITY_SCOPE.COLLEGE) {
    return true;
  }

  if (scope === VISIBILITY_SCOPE.DEPARTMENT) {
    return Boolean(studentDeptId && questionDeptId && studentDeptId === questionDeptId);
  }

  if (scope === VISIBILITY_SCOPE.SELECTED_DEPARTMENTS) {
    const allowedDeptIds = (question.visibility?.departmentIds || []).map((d) => d.toString());
    return Boolean(studentDeptId && allowedDeptIds.includes(studentDeptId));
  }

  return false;
}

module.exports = {
  buildStudentQuestionFilter,
  canStudentSeeQuestion,
};
