import { ACTIVITY_COLUMNS } from '../../constants';
import { formatDate } from '../../utils/date.js';
import SortHeader from '../common/SortHeader.jsx';
import StatusBadge from '../common/StatusBadge.jsx';

// Tabel pada layar lebar, berubah menjadi kartu pada layar kecil (lihat styles/index.css).
export default function ActivityTable({ activities, user, busyId, sort, onSort, onToggle }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          {ACTIVITY_COLUMNS.map((c) => (
            <SortHeader key={c.key} field={c.key} label={c.label} sort={sort} onSort={onSort} />
          ))}
          <th><span className="sr-only">Aksi</span></th>
        </tr>
      </thead>
      <tbody>
        {activities.map((a) => {
          const canEdit = user.role === 'manager' || a.salesId === user.id;
          const visited = a.status === 'VISITED';
          return (
            <tr key={a.id}>
              <td data-label="Entitas" className="primary-cell">
                {a.entityName}
                <span className="muted small"> {a.entityType}</span>
              </td>
              <td data-label="Segmen">{a.segment}</td>
              <td data-label="Wilayah">{a.region}</td>
              <td data-label="Tanggal">{formatDate(a.visitDate)}</td>
              <td data-label="Sales">{a.salesName}</td>
              <td data-label="Status"><StatusBadge status={a.status} /></td>
              <td className="actions">
                <button
                  className="btn"
                  disabled={!canEdit || busyId === a.id}
                  title={canEdit ? undefined : 'Hanya Sales pemilik yang dapat mengubah'}
                  onClick={() => onToggle(a)}
                >
                  {visited ? 'Tandai belum' : 'Tandai dikunjungi'}
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
