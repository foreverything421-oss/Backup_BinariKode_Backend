export const newSection = (type, index) => ({
  id: crypto.randomUUID(),
  title: `Section ${index}`,
  type,
  questions: [],
});
