const mongoose = require('mongoose');

// Deliberately contains no mutable question content or classification fields.
const schema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  masterQuestionId: { type: String, required: true },
  available: { type: Boolean, required: true },
  reason: { type: String, required: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, required: true },
  approvedAt: { type: Date, required: true },
}, { timestamps: true, strict: 'throw' });
schema.index({ collegeId: 1, masterQuestionId: 1 }, { unique: true });
module.exports = mongoose.model('QuestionAvailabilityOverride', schema);
