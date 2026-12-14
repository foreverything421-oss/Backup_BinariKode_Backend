const mongoose = require('mongoose');
const tenantScope = require('../../../../shared/plugins/tenantScope');
const schema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  objectiveId: { type: String, required: true },
  patternId: { type: String, required: true },
  sourceQuestionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  sourceMasterQuestionId: { type: String, default: null },
  stage: { type: Number, min: 0, max: 4, required: true },
  intervalDays: { type: Number, required: true },
  dueAt: { type: Date, required: true },
  lastScore: { type: Number, min: 0, max: 100, required: true },
  lastPracticedAt: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  stateVersion: { type: Number, default: 1 },
}, { timestamps: true, strict: 'throw' });
schema.index({ collegeId: 1, studentId: 1, objectiveId: 1, patternId: 1 }, { unique: true });
schema.index({ collegeId: 1, studentId: 1, dueAt: 1 });
schema.plugin(tenantScope);
module.exports = mongoose.model('RevisionSchedule', schema);
