import { learningService } from '@/student/services/learningService';

// Presents a learning-assessment attempt through the college exam room (StudentExamWorkspacePage): same screen, same proctoring,
// backed by the learning endpoints. Hidden/protected test details never reach the client (the server only returns public samples).
const LEVELS = { foundation: 'Foundation', beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced', unsure: 'Placement' };
const TYPES = { diagnostic: 'Diagnostic', foundation_completion: 'Foundation Completion', topic_mastery: 'Topic Mastery', level_promotion: 'Level Promotion', remedial: 'Remedial' };
const wrap = data => ({ data: { data } });
const unsupported = message => Promise.reject({ response: { data: { message } } });

export function createLearningExamAdapter({ onSubmitted, initial = null }) {
  let attempt = initial;   // draft caches in the exam room are keyed by the adapter id, so it embeds the attempt id
  const need = () => { if (!attempt) throw new Error('No active learning assessment.'); return attempt._id; };
  const runCoding = async (qid, p) => {
    const res = await learningService.runAssessmentCoding(need(), qid, { language: p.language, sourceCode: p.sourceCode });
    const r = res.data?.data || {};
    return { ...r, testResults: (r.sampleResults || []).map(s => ({ testCaseIndex: s.index, passed: s.passed, error: s.passed ? '' : String(s.status || 'failed').replace(/_/g, ' '), input: s.input, expectedOutput: s.expectedOutput, actualOutput: s.actualOutput })) };
  };
  return {
    id: `learning-${initial?._id || 'active'}`,
    exitPath: '/student/practice?tab=learning',
    onSubmitted,
    service: {
      async startAssessment() {
        const res = await learningService.getActiveAssessment();
        attempt = res.data?.data?.activeAttempt;
        if (initial && attempt && String(attempt._id) !== String(initial._id)) return unsupported('The assessment changed; please reopen it.');
        if (!attempt) return unsupported('No active learning assessment found.');
        const answers = new Map((attempt.codingAnswers || []).map(a => [a.itemId, a]));
        const mcq = (attempt.mcqItems || []).map(i => ({ _id: i.itemId, type: 'mcq', title: i.prompt, text: i.prompt, options: i.options, answerMode: i.multipleCorrect ? 'multiple' : 'single', points: i.marks, sectionId: 'mcq', sectionTitle: 'Conceptual MCQs' }));
        const coding = (attempt.codingItems || []).map(i => ({ _id: i.itemId, type: 'programming', title: i.title, description: i.description, inputFormat: i.inputFormat, outputFormat: i.outputFormat, constraints: i.constraints,
          examples: i.examples, starterCode: i.starterCode, difficulty: i.difficulty, points: i.marks, savedCode: answers.get(i.itemId)?.sourceCode, savedLanguage: answers.get(i.itemId)?.language, sectionId: 'coding', sectionTitle: 'Coding Problems' }));
        return wrap({ title: `${TYPES[attempt.assessmentType] || 'Assessment'} — ${LEVELS[attempt.targetLevel] || attempt.targetLevel} (Attempt #${attempt.retakeNumber || 1})`,
          questions: [...mcq, ...coding], timeRemainingSeconds: Math.max(0, Math.floor((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000)),
          mcqAnswers: (attempt.mcqAnswers || []).map(a => ({ questionId: a.itemId, selectedOptionIds: a.selectedOptionIds })),
          warningCount: attempt.warningCount || 0, maxWarnings: attempt.maxWarnings ?? 2, proctoringConfig: { forceFullscreen: true, autoSubmitOnViolations: true } });
      },
      autosaveDraft: (_id, p) => learningService.autosaveAssessment(need(), p.selectedOptionIds
        ? { mcqAnswers: [{ itemId: p.questionId, selectedOptionIds: p.selectedOptionIds }] }
        : { codingAnswers: [{ itemId: p.questionId, language: p.language, sourceCode: p.code }] }),
      recordViolation: (_id, p) => learningService.recordAssessmentViolation(need(), { type: p.type }),
      async runAssessmentQuestion(_id, qid, p) {
        if (p.testCases) return unsupported('Custom test cases are not available in protected learning assessments.');
        return wrap(await runCoding(qid, p));
      },
      async submitAssessmentQuestion(_id, qid, p) {
        const r = await runCoding(qid, p);
        const bad = (r.testResults || []).find(t => !t.passed);
        return wrap({ ...r, allPassed: r.totalTests > 0 && r.passedTests === r.totalTests, score: r.passedTests, maxQuestionPoints: r.totalTests, firstFailedTest: bad || null, errorMessage: null });
      },
      async submitAssessment(_id, { reason, finalCodes = [], finalMcqAnswers = [] }) {
        await learningService.autosaveAssessment(need(), {
          mcqAnswers: finalMcqAnswers.map(a => ({ itemId: a.questionId, selectedOptionIds: a.selectedOptionIds })),
          codingAnswers: finalCodes.filter(c => c.sourceCode?.trim()).map(c => ({ itemId: c.questionId, language: c.language, sourceCode: c.sourceCode })),
        }).catch(() => {});
        const res = await learningService.submitAssessment(need(), { reason });
        return wrap({ ...(res.data?.data || {}), status: res.data?.data?.status || (reason === 'timed_out' ? 'timed_out' : 'submitted'), resultsPending: false, learningResult: res.data?.data });
      },
    },
  };
}
