const mongoose = require('mongoose');

const userDailyActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      default: null,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD (UTC)
      required: true,
    },
    firstSeenAt: {
      type: Date,
      required: true,
    },
    lastSeenAt: {
      type: Date,
      required: true,
    },
    timeStayedSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    sessions: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: false,
  }
);

userDailyActivitySchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('UserDailyActivity', userDailyActivitySchema);
