const { randomUUID } = require('node:crypto');
const ApiError = require('../utils/ApiError');

const fail = (message) => { throw new ApiError(400, message); };
const text = (value, max, label) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max) fail(`Invalid ${label}.`);
  return value.trim();
};
const points = (value, fallback) => {
  const result = value === undefined ? fallback : value;
  if (!Number.isSafeInteger(result) || result < 1 || result > 10000) fail('Marks must be an integer between 1 and 10000.');
  return result;
};

// Normalize only authoring input. Database ownership checks remain in the service.
const normalizeSections = (input) => {
  if (!Array.isArray(input) || input.length < 1 || input.length > 20) fail('An assessment requires 1 to 20 sections.');
  const ids = new Set();
  const id = (value) => {
    const result = value === undefined ? randomUUID() : text(value, 64, 'identifier');
    if (!/^[a-zA-Z0-9_-]+$/.test(result) || ['__proto__', 'constructor', 'prototype'].includes(result) || ids.has(result)) fail('Identifiers must be valid and unique.');
    ids.add(result);
    return result;
  };
  let count = 0;
  const programmingIds = new Set();
  return input.map((section) => {
    if (!section || !['mcq', 'programming'].includes(section.type)) fail('Invalid section type.');
    if (!Array.isArray(section.questions) || section.questions.length < 1) fail('Every section requires questions.');
    count += section.questions.length;
    if (count > 200) fail('An assessment supports at most 200 questions.');
    return {
      id: id(section.id),
      title: text(section.title, 150, 'section title'),
      type: section.type,
      questions: section.questions.map((question) => {
        if (!question || typeof question !== 'object') fail('Invalid question.');
        if (section.type === 'programming') {
          if (typeof question.questionId !== 'string' || !/^[a-f0-9]{24}$/i.test(question.questionId)) fail('Invalid programming question ID.');
          const questionId = question.questionId.toLowerCase();
          if (programmingIds.has(questionId)) fail('A programming question cannot appear twice.');
          programmingIds.add(questionId);
          return { questionId, points: points(question.points, 100) };
        }
        if (!['single', 'multiple'].includes(question.answerMode)) fail('Invalid MCQ answer mode.');
        if (!Array.isArray(question.options) || question.options.length < 2 || question.options.length > 10) fail('MCQs require 2 to 10 options.');
        const labels = new Set();
        const options = question.options.map((option) => {
          if (!option || typeof option !== 'object') fail('Invalid option.');
          const label = text(option.text, 2000, 'option text');
          if (labels.has(label.toLowerCase())) fail('Options must have distinct text.');
          labels.add(label.toLowerCase());
          return { id: id(option.id), text: label };
        });
        const correct = question.correctOptionIds;
        if (!Array.isArray(correct) || !correct.length || new Set(correct).size !== correct.length ||
            correct.some((value) => !options.some((option) => option.id === value))) fail('Select valid correct options.');
        if (question.answerMode === 'single' && correct.length !== 1) fail('Single-answer MCQs require exactly one correct option.');
        if (question.answerMode === 'multiple' && correct.length < 2) fail('Multiple-answer MCQs require at least two correct options.');
        return {
          id: id(question.id), text: text(question.text, 10000, 'question text'),
          points: points(question.points, 20), answerMode: question.answerMode,
          options, correctOptionIds: [...correct],
        };
      }),
    };
  });
};

// Explicit allowlist: never spread authoring data into student responses.
const studentSections = (sections) => sections.map((section) => ({
  id: section.id, title: section.title, type: section.type,
  questions: section.questions.map((question) => section.type === 'mcq' ? {
    id: question.id, text: question.text, points: question.points, answerMode: question.answerMode,
    options: question.options.map((option) => ({ id: option.id, text: option.text })),
  } : { questionId: question.questionId, points: question.points }),
}));

const gradeMcq = (question, selectedOptionIds) => {
  if (!Array.isArray(selectedOptionIds) || selectedOptionIds.length > 10 || new Set(selectedOptionIds).size !== selectedOptionIds.length ||
      selectedOptionIds.some((value) => !question.options.some((option) => option.id === value))) fail('Invalid selected options.');
  if (question.answerMode === 'single' && selectedOptionIds.length > 1) fail('Select only one option.');
  return selectedOptionIds.length === question.correctOptionIds.length &&
    question.correctOptionIds.every((value) => selectedOptionIds.includes(value)) ? question.points : 0;
};

const validateMcqAnswers = (sections, answers) => {
  if (!Array.isArray(answers) || answers.length > 200) fail('Invalid MCQ answers.');
  const questions = new Map((sections || []).filter((section) => section.type === 'mcq')
    .flatMap((section) => section.questions).map((question) => [question.id, question]));
  const seen = new Set();
  return answers.map((answer) => {
    const question = questions.get(answer?.questionId);
    if (!question || seen.has(answer.questionId)) fail('Unknown or duplicate MCQ question.');
    seen.add(answer.questionId);
    gradeMcq(question, answer.selectedOptionIds);
    return { questionId: question.id, selectedOptionIds: [...answer.selectedOptionIds] };
  });
};

const gradeMcqSections = (sections, answers) => {
  const validated = validateMcqAnswers(sections, answers);
  const selected = new Map(validated.map((answer) => [answer.questionId, answer.selectedOptionIds]));
  return (sections || []).filter((section) => section.type === 'mcq').flatMap((section) =>
    section.questions.map((question) => ({ sectionId: section.id, questionId: question.id,
      score: gradeMcq(question, selected.get(question.id) || []), maxScore: question.points })));
};

const sectionResultsVisible = (assessment, now = new Date(), roundNumber = null) => {
  if (roundNumber !== null && Array.isArray(assessment.rounds) && assessment.rounds.length > 0) {
    const r = assessment.rounds.find((item) => item.roundNumber === Number(roundNumber));
    if (r?.resultsReleased) return true;
  }
  return !assessment.sections || assessment.resultsVisibility === 'immediate' ||
    (assessment.resultsVisibility !== 'manual' && now >= new Date(assessment.endTime));
};

const studentSectionResult = (assessment, result) => {
  if (sectionResultsVisible(assessment)) return result;
  const { totalScore, mcqResults, submissions, ...safe } = result;
  return { ...safe, resultsPending: true };
};

const sectionScores = (sections, codingResults, mcqResults) => {
  const coding = new Map((codingResults || []).map((result) => [String(result.questionId), result.score || 0]));
  const mcqs = new Map((mcqResults || []).map((result) => [result.questionId, result.score || 0]));
  return (sections || []).map((section) => ({
    sectionId: section.id, title: section.title, type: section.type,
    score: section.questions.reduce((sum, question) => sum + (section.type === 'mcq' ? mcqs.get(question.id) || 0 : coding.get(String(question.questionId)) || 0), 0),
    maxScore: section.questions.reduce((sum, question) => sum + question.points, 0),
  }));
};

const normalizeRounds = (input) => {
  if (!Array.isArray(input) || input.length < 1 || input.length > 10) {
    fail('An assessment requires 1 to 10 rounds.');
  }
  return input.map((round, index) => {
    if (!round || typeof round !== 'object') fail('Invalid round.');
    const roundNumber = index + 1;
    const title = text(round.title || `Round ${roundNumber}`, 150, 'round title');
    const durationMinutes =
      round.durationMinutes === null || round.durationMinutes === undefined || round.durationMinutes === ''
        ? null
        : Number(round.durationMinutes);
    if (durationMinutes !== null && (!Number.isSafeInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 360)) {
      fail('Round duration must be between 5 and 360 minutes.');
    }
    const qualifyFromPrevious =
      roundNumber === 1 || round.qualifyFromPrevious === null || round.qualifyFromPrevious === undefined || round.qualifyFromPrevious === ''
        ? null
        : Number(round.qualifyFromPrevious);
    if (qualifyFromPrevious !== null && (!Number.isSafeInteger(qualifyFromPrevious) || qualifyFromPrevious < 1 || qualifyFromPrevious > 10000)) {
      fail('Qualifying student count must be an integer between 1 and 10000.');
    }
    const qualifiedStudentIds = Array.isArray(round.qualifiedStudentIds)
      ? round.qualifiedStudentIds.filter((v) => typeof v === 'string' && /^[a-f0-9]{24}$/i.test(v))
      : [];
    const status = ['pending', 'active', 'completed'].includes(round.status)
      ? round.status
      : (roundNumber === 1 ? 'active' : 'pending');
    const startMode = round.startMode === 'manual' ? 'manual' : 'auto';
    let startTime = null;
    if (round.startTime) {
      const parsedStart = new Date(round.startTime);
      if (isNaN(parsedStart.getTime())) fail(`Invalid start time for Round ${roundNumber}.`);
      startTime = parsedStart;
    }
    const manualStartedAt = round.manualStartedAt ? new Date(round.manualStartedAt) : null;
    return {
      roundNumber,
      title,
      durationMinutes,
      sections: normalizeSections(round.sections),
      qualifyFromPrevious,
      qualifiedStudentIds,
      status,
      startMode,
      startTime,
      manualStartedAt: manualStartedAt && !isNaN(manualStartedAt.getTime()) ? manualStartedAt : null,
      resultsReleased: Boolean(round.resultsReleased),
    };
  });
};

module.exports = { normalizeSections, normalizeRounds, studentSections, gradeMcq, validateMcqAnswers, gradeMcqSections,
  sectionResultsVisible, studentSectionResult, sectionScores };
