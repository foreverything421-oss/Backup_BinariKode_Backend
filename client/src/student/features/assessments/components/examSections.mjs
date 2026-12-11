export function workspaceQuestions(data) {
  if (!data.sections?.length) return data.questions || [];
  const coding = new Map((data.questions || []).map((question) => [String(question._id), question]));
  return data.sections.flatMap((section) => section.questions.map((question) => {
    const content = section.type === 'mcq'
      ? { ...question, _id: question.id, title: question.text, type: 'mcq' }
      : { ...coding.get(String(question.questionId)), type: 'programming' };
    return { ...content, sectionId: section.id, sectionTitle: section.title };
  }));
}
