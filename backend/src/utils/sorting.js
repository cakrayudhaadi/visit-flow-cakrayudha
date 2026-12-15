function parseSort(query, fields, defaultField) {
    const sortBy = query.sortBy || defaultField;
    const order = query.order || 'asc';
    const bad = {};
    if (!fields.includes(sortBy)) bad.sortBy = `sortBy harus salah satu dari: ${fields.join(', ')}.`;
    if (!['asc', 'desc'].includes(order)) bad.order = 'order harus asc atau desc.';
    return { sortBy, order, bad };
}

function sortItems(items, sortBy, order) {
  const dir = order === 'desc' ? -1 : 1;
  const value = (item) => String(item[sortBy]).toLowerCase();
  return [...items].sort((a, b) => {
    const [x, y] = [value(a), value(b)];
    return (x < y ? -dir : x > y ? dir : 0) || a.id.localeCompare(b.id);
  });
}

export { parseSort, sortItems };