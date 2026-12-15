export default function SortHeader({ field, label, sort, onSort }) {
  const active = sort.sortBy === field;
  const ariaSort = active ? (sort.order === 'asc' ? 'ascending' : 'descending') : 'none';
  return (
    <th aria-sort={ariaSort}>
      <button type="button" className={`sort-btn ${active ? 'is-active' : ''}`} onClick={() => onSort(field)}>
        {label}
        <span className="sort-icon" aria-hidden="true">{active ? (sort.order === 'asc' ? '▲' : '▼') : '↕'}</span>
      </button>
    </th>
  );
}
