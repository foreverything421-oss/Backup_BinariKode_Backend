const mongoose = require('mongoose');
const tenantScope = require('../shared/plugins/tenantScope');
const schema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required() { return this.ownerType !== 'independent'; }, default: undefined },
  ownerType: { type: String, enum: ['college', 'independent'], default: 'college' },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required() { return !this.masterQuestionId; }, default: null },
  masterQuestionId: { type: String, default: null },
}, { timestamps: true });
schema.index({ collegeId: 1, studentId: 1, questionId: 1 }, { unique: true, partialFilterExpression: { questionId: { $type: 'objectId' } } });
schema.index({ collegeId: 1, studentId: 1, masterQuestionId: 1 }, { unique: true, partialFilterExpression: { masterQuestionId: { $type: 'string' } } });
schema.index({ studentId: 1, masterQuestionId: 1 }, { unique: true, partialFilterExpression: { ownerType: 'independent', masterQuestionId: { $type: 'string' } } });
schema.pre('validate', function () {
  if (this.ownerType === 'independent' && (this.collegeId || !this.masterQuestionId)) throw new Error('Independent learners may only save global questions without a college.');
});
schema.index({ collegeId: 1, studentId: 1, createdAt: -1, _id: -1 });
schema.plugin(tenantScope);
module.exports = mongoose.model('SavedQuestion', schema);
