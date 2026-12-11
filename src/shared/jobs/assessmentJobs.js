const Assessment = require('../../models/Assessment');
const AssessmentSession = require('../../models/AssessmentSession');
const User = require('../../models/User');
const { runAsPlatform, runWithTenantContext } = require('../context/tenantContext');

let timer;
let running = false;

// Finish saved section attempts even when a student closes the browser before expiry.
async function finalizeExpiredSectionAssessments() {
  if (running) return;
  running = true;
  try {
    const attempts = await runAsPlatform(() => AssessmentSession.aggregate([
      { $match: { evaluatedAt: null, $or: [
        { status: { $in: ['in_progress', 'timed_out'] }, expiresAt: { $lte: new Date() } },
        { status: 'terminated_proctor' },
      ] } },
      { $lookup: { from: Assessment.collection.name, localField: 'assessmentId', foreignField: '_id', as: 'assessment' } },
      { $match: { 'assessment.0.sections.0': { $exists: true } } },
      { $sort: { expiresAt: 1 } },
      { $limit: 20 },
      { $project: { collegeId: 1, studentId: 1, assessmentId: 1 } },
    ]));
    for (const attempt of attempts) {
      try {
        await runWithTenantContext({ collegeId: attempt.collegeId }, async () => {
          const student = await User.findById(attempt.studentId).lean();
          if (!student) return;
          const { submitAssessment } = require('../../student/features/assessment/services/studentAssessment.service');
          await submitAssessment(attempt.studentId, attempt.assessmentId, student, {});
        });
      } catch (error) {
        if (error.statusCode !== 409) console.error('[assessment] Finalization failed:', error.message);
      }
    }
  } finally {
    running = false;
  }
}

function startAssessmentScheduler() {
  if (timer) return;
  timer = setInterval(() => finalizeExpiredSectionAssessments().catch((error) => {
    console.error('[assessment] Scheduler failed:', error.message);
  }), 30000);
  timer.unref();
}

function stopAssessmentScheduler() { clearInterval(timer); timer = null; }
module.exports = { finalizeExpiredSectionAssessments, startAssessmentScheduler, stopAssessmentScheduler };
