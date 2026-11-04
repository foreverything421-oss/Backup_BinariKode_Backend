/**
 * Question and list filtering utilities.
 */

export const filterItemsBySearch = (items = [], query = '', keys = ['title']) => {
  if (!query.trim()) return items;
  const q = query.toLowerCase();
  return items.filter((item) =>
    keys.some((key) => {
      const val = item[key];
      if (Array.isArray(val)) {
        return val.some((v) => String(v).toLowerCase().includes(q));
      }
      return val && String(val).toLowerCase().includes(q);
    })
  );
};

export const filterByDifficulty = (items = [], difficulty = '') => {
  if (!difficulty) return items;
  return items.filter((item) => item.difficulty === difficulty);
};
