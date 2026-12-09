const mongoose = require('mongoose');
const tenantScope = require('../shared/plugins/tenantScope');
const schema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
}, { timestamps: true });
schema.index({ collegeId: 1, studentId: 1, questionId: 1 }, { unique: true });
schema.index({ collegeId: 1, studentId: 1, createdAt: -1, _id: -1 });
schema.plugin(tenantScope);
module.exports = mongoose.model('SavedQuestion', schema);
