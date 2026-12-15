import { ENTITY_COLUMNS } from '../../constants';
import SortHeader from '../common/SortHeader.jsx';

export default function EntityTable({ entities, sort, onSort }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          {ENTITY_COLUMNS.map((c) => (
            <SortHeader key={c.key} field={c.key} label={c.label} sort={sort} onSort={onSort} />
          ))}
        </tr>
      </thead>
      <tbody>
        {entities.map((e) => (
          <tr key={e.id}>
            <td data-label="Nama" className="primary-cell">{e.name}</td>
            <td data-label="Jenis">{e.type}</td>
            <td data-label="Segmen">{e.segment}</td>
            <td data-label="Wilayah">{e.region}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
