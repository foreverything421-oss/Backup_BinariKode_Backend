const User = require('../../models/User');
const { runAsPlatform } = require('../context/tenantContext');
const { buildEligibleStudentsQuery } = require('../policies/assessmentPolicy');
const { notify } = require('./notificationService');

/** Every function here is best-effort and never throws. */

const eligibleStudentIds = async (assessment) =>
  runAsPlatform(async () => {
    const rows = await User.find(buildEligibleStudentsQuery(assessment)).select('_id').lean();
    return rows.map((r) => r._id);
  });

const fmt = (d) =>
  new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

/** A published assessment tells every eligible student, once. */
const assessmentAssigned = async (assessment) => {
  try {
    if (!assessment || assessment.status !== 'published' || !assessment.collegeId) return 0;
    const ids = await eligibleStudentIds(assessment);
    return notify(ids, {
      type: 'assessment.assigned',
      title: `New test: ${assessment.title}`,
      body: `Starts ${fmt(assessment.startTime)} IST · ${assessment.durationMinutes} min.`,
      link: '/student/tests',
      meta: { assessmentId: String(assessment._id) },
      dedupeKey: `assessment-assigned:${assessment._id}`,
    }, { collegeId: assessment.collegeId });
  } catch (err) {
    console.error('[events] assessmentAssigned failed:', err.message);
    return 0;
  }
};

/** Alerts the teacher who owns the assessment when a student trips proctoring. */
const proctoringViolation = async ({ assessment, session, studentId, type, strikeNumber, terminated }) => {
  try {
    const teacherId = assessment?.teacherId || assessment?.createdBy;
    if (!teacherId) return 0;
    const student = await runAsPlatform(async () => await User.findById(studentId).select('fullName').lean());
    const name = student?.fullName || 'A student';
    const label = String(type || '').replace(/_/g, ' ');
    return notify([teacherId], {
      type: terminated ? 'proctoring.terminated' : 'proctoring.violation',
      title: terminated ? `${name}'s exam was auto-submitted` : `Proctoring alert: ${name}`,
      body: terminated
        ? `Violation limit reached (${label}) in "${assessment.title}".`
        : `${label} (warning ${strikeNumber}) in "${assessment.title}".`,
      link: `/teacher/tests/${assessment._id}/results`,
      meta: { assessmentId: String(assessment._id), studentId: String(studentId), violation: type },
      dedupeKey: `violation:${session._id}:${strikeNumber}`,
    }, { collegeId: assessment.collegeId });
  } catch (err) {
    console.error('[events] proctoringViolation failed:', err.message);
    return 0;
  }
};

/** Tells a teacher the first time each student submits to their question. */
const firstQuestionSubmission = async ({ question, student }) => {
  try {
    if (!question?.createdBy || !student || student.role !== 'student') return 0;
    if (String(question.createdBy) === String(student._id)) return 0;
    return notify([question.createdBy], {
      type: 'submission.new',
      title: `${student.fullName || 'A student'} submitted "${question.title}"`,
      body: 'Open the question dashboard to review it.',
      link: `/teacher/questions/${question._id}/dashboard`,
      meta: { questionId: String(question._id), studentId: String(student._id) },
      dedupeKey: `first-submission:${question._id}:${student._id}`,
    }, { collegeId: student.collegeId });
  } catch (err) {
    console.error('[events] firstQuestionSubmission failed:', err.message);
    return 0;
  }
};

module.exports = { assessmentAssigned, proctoringViolation, firstQuestionSubmission, eligibleStudentIds, fmt };
