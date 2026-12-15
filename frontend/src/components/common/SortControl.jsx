// Pengurutan untuk layar kecil, saat header tabel disembunyikan.
export default function SortControl({ options, sort, onChange }) {
  const flip = () => onChange({ ...sort, order: sort.order === 'asc' ? 'desc' : 'asc' });
  return (
    <div className="sort-control">
      <label className="sort-control-field">
        <span>Urutkan</span>
        <select value={sort.sortBy} onChange={(e) => onChange({ ...sort, sortBy: e.target.value })}>
          {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
      </label>
      <button type="button" className="btn" onClick={flip}>{sort.order === 'asc' ? 'Naik ▲' : 'Turun ▼'}</button>
    </div>
  );
}
