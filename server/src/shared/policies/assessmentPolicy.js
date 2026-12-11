const { AUDIENCE_SCOPE } = require('../utils/constants');

/**
 * Checks if a student is eligible for an assessment based on the assessment's audience rules.
 *
 * Rules:
 * 1. audience.scope === 'college' -> all students in the college are eligible (subject to passingYears / sections).
 * 2. audience.scope === 'departments' -> student's home departmentId must be in audience.departmentIds.
 * 3. audience.passingYears -> if specified, student.passingYear must be in the list.
 * 4. audience.sections -> if specified, student.section must be in the list.
 *
 * @param {Object} assessment
 * @param {Object} student - req.user (role: 'student', departmentId, passingYear, section)
 * @returns {boolean}
 */
function isStudentEligibleForAssessment(assessment, student) {
  if (!assessment || !student) return false;
  if (assessment.collegeId && student.collegeId && String(assessment.collegeId) !== String(student.collegeId)) return false;

  const audience = assessment.audience || { scope: AUDIENCE_SCOPE.COLLEGE };

  // 1. Department Scope Check
  if (audience.scope === AUDIENCE_SCOPE.DEPARTMENTS) {
    if (!student.departmentId) return false;
    const studentDeptStr = student.departmentId.toString();
    const allowedDeptIds = (audience.departmentIds || []).map((d) => d.toString());
    if (!allowedDeptIds.includes(studentDeptStr)) {
      return false;
    }
  }

  // 2. Passing Year Filter (Batch)
  if (Array.isArray(audience.passingYears) && audience.passingYears.length > 0) {
    if (!student.passingYear || !audience.passingYears.includes(Number(student.passingYear))) {
      return false;
    }
  }

  // 3. Section Filter
  if (Array.isArray(audience.sections) && audience.sections.length > 0) {
    if (!student.section || !audience.sections.includes(student.section.toUpperCase().trim())) {
      return false;
    }
  }

  return true;
}

/**
 * Builds a MongoDB query filter for listing published assessments visible/eligible for a student.
 *
 * @param {Object} student
 * @returns {Object} MongoDB query filter
 */
function buildStudentAssessmentFilter(student) {
  const baseFilter = {
    status: 'published',
  };

  if (!student || !student.departmentId) {
    return {
      ...baseFilter,
      'audience.scope': AUDIENCE_SCOPE.COLLEGE,
    };
  }

  const deptOrCollege = [
    { 'audience.scope': AUDIENCE_SCOPE.COLLEGE },
    {
      'audience.scope': AUDIENCE_SCOPE.DEPARTMENTS,
      'audience.departmentIds': student.departmentId,
    },
  ];

  return {
    ...baseFilter,
    $or: deptOrCollege,
  };
}

/**
 * Builds a User query matching every student eligible for an assessment's audience.
 * Mirrors isStudentEligibleForAssessment() so notifications reach exactly the same people.
 */
function buildEligibleStudentsQuery(assessment) {
  const audience = assessment.audience || { scope: AUDIENCE_SCOPE.COLLEGE };
  const q = { collegeId: assessment.collegeId, role: 'student', isActive: { $ne: false } };
  if (audience.scope === AUDIENCE_SCOPE.DEPARTMENTS) {
    q.departmentId = { $in: audience.departmentIds || [] };
  }
  if (Array.isArray(audience.passingYears) && audience.passingYears.length > 0) {
    q.passingYear = { $in: audience.passingYears.map(Number) };
  }
  if (Array.isArray(audience.sections) && audience.sections.length > 0) {
    q.section = { $in: audience.sections.map((x) => String(x).toUpperCase().trim()) };
  }
  return q;
}

module.exports = {
  buildEligibleStudentsQuery,
  isStudentEligibleForAssessment,
  buildStudentAssessmentFilter,
};
