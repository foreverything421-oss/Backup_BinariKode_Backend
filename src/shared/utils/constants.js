const ROLES = {
  SUPER_ADMIN: 'super_admin',
  COLLEGE_ADMIN: 'college_admin',
  ADMIN: 'admin', // alias for college_admin for backward compatibility
  HOD: 'hod',
  TEACHER: 'teacher',
  STUDENT: 'student',
};

const COLLEGE_STATUS = {
  TRIAL: 'trial',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  CANCELLED: 'cancelled',
  DELETED: 'deleted',
};

const VISIBILITY_SCOPE = {
  PRIVATE: 'private',
  DEPARTMENT: 'department',
  SELECTED_DEPARTMENTS: 'selected_departments',
  COLLEGE: 'college',
};

const AUDIENCE_SCOPE = {
  COLLEGE: 'college',
  DEPARTMENTS: 'departments',
};

const RESULTS_VISIBILITY = {
  IMMEDIATE: 'immediate',
  AFTER_END: 'after_end',
  MANUAL: 'manual',
};

const QUESTION_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
};

const DIFFICULTY = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
};

const SUBMISSION_STATUS = {
  QUEUED: 'queued',
  RUNNING: 'running',
  ACCEPTED: 'accepted',
  WRONG_ANSWER: 'wrong_answer',
  COMPILE_ERROR: 'compile_error',
  RUNTIME_ERROR: 'runtime_error',
  TIME_LIMIT_EXCEEDED: 'time_limit_exceeded',
  INTERNAL_ERROR: 'internal_error',
};

const REVIEW_STATUS = {
  PENDING: 'pending',
  REVIEWED: 'reviewed',
};

// Judge0 language IDs
const LANGUAGE_IDS = {
  java: 62,
  cpp: 54,
  c: 50,
  python: 71,
};

const SUPPORTED_LANGUAGES = ['java'];

const ASSESSMENT_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
};

const SESSION_STATUS = {
  IN_PROGRESS: 'in_progress',
  SUBMITTED: 'submitted',
  TERMINATED_PROCTOR: 'terminated_proctor',
  TIMED_OUT: 'timed_out',
};

const VIOLATION_TYPES = {
  TAB_SWITCH: 'tab_switch',
  WINDOW_BLUR: 'window_blur',
  LEFT_FULLSCREEN: 'left_fullscreen',
  PASTE_ATTEMPT: 'paste_attempt',
  AWAY_TIMEOUT: 'away_timeout',
};

const DIFFICULTY_POINTS = {
  Easy: 50,
  Medium: 75,
  Hard: 100,
};

module.exports = {
  ROLES,
  COLLEGE_STATUS,
  VISIBILITY_SCOPE,
  AUDIENCE_SCOPE,
  RESULTS_VISIBILITY,
  QUESTION_STATUS,
  DIFFICULTY,
  DIFFICULTY_POINTS,
  SUBMISSION_STATUS,
  REVIEW_STATUS,
  ASSESSMENT_STATUS,
  SESSION_STATUS,
  VIOLATION_TYPES,
  LANGUAGE_IDS,
  SUPPORTED_LANGUAGES,
};
