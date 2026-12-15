const mongoose = require('mongoose');
const tenantScope = require('../../../../shared/plugins/tenantScope');

const schema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  onboardingStatus: { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
  selectedLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'unsure'], default: null },
  preferredLanguage: { type: String, enum: ['java', 'cpp', 'c', 'python'], default: null },
  programmingExperience: { type: String, enum: ['none', 'some', 'comfortable'], default: null },
  dailyStudyMinutes: { type: Number, min: 15, max: 480, default: null },
  timezone: { type: String, maxlength: 100, default: null },
  targetCompanyIds: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Company' }], default: [] },
  currentLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: null },
  learningStage: { type: String, enum: ['diagnostic', 'foundation', 'core_learning', 'topic_assessment',
    'promotion_assessment', 'remedial_learning', 'unrestricted_practice'], default: 'diagnostic' },
  curriculumVersionId: { type: String, default: null },
  fullQuestionBankUnlocked: { type: Boolean, default: false },
  stateVersion: { type: Number, default: 1, min: 1 },
}, { timestamps: true, strict: 'throw' });

schema.index({ collegeId: 1, studentId: 1 }, { unique: true });
schema.plugin(tenantScope);
module.exports = mongoose.model('StudentLearningState', schema);
