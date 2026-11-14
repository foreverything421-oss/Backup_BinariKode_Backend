const calculateSubmissionStats = (submissions = []) => {
  if (!submissions.length) {
    return { total: 0, accepted: 0, pendingReview: 0, acceptanceRate: 0 };
  }

  const accepted = submissions.filter((s) => s.status === 'ACCEPTED').length;
  const pendingReview = submissions.filter(
    (s) => !s.teacherReview || s.teacherReview.status === 'PENDING'
  ).length;

  return {
    total: submissions.length,
    accepted,
    pendingReview,
    acceptanceRate: Math.round((accepted / submissions.length) * 100),
  };
};

module.exports = {
  calculateSubmissionStats,
};
