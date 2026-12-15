import { useState } from 'react';
import { DEFAULT_ENTITY_SORT, ENTITY_COLUMNS, SEGMENTS } from '../constants';
import useEntities from '../hooks/useEntities.js';
import useSort from '../hooks/useSort.js';
import Alert from '../components/common/Alert.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import SortControl from '../components/common/SortControl.jsx';
import Field from '../components/common/Field.jsx';
import EntityForm from '../components/entities/EntityForm.jsx';
import EntityTable from '../components/entities/EntityTable.jsx';

export default function EntitiesPage() {
  const [filters, setFilters] = useState({ search: '', segment: '' });
  const [notice, setNotice] = useState('');
  const { sort, setSort, toggle } = useSort(DEFAULT_ENTITY_SORT);
  const { entities, loading, error, reload } = useEntities({ ...filters, ...sort });

  const bind = (name) => ({
    value: filters[name],
    onChange: (e) => setFilters((f) => ({ ...f, [name]: e.target.value })),
  });

  return (
    <div className="split">
      <section className="card">
        <h2>Tambah entitas baru</h2>
        {notice && <Alert variant="success">{notice}</Alert>}
        <EntityForm
          onSaved={(entity) => {
            setNotice(`"${entity.name}" berhasil ditambahkan dan siap dipilih saat membuat rencana kunjungan.`);
            reload();
          }}
        />
      </section>

      <section className="stack">
        <div className="card filters filters-compact">
          <Field label="Cari entitas">
            <input placeholder="Nama entitas" {...bind('search')} />
          </Field>
          <Field label="Segmen">
            <select {...bind('segment')}>
              <option value="">Semua</option>
              {SEGMENTS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>

        {error && <Alert action={<button className="btn btn-link" onClick={reload}>Coba lagi</button>}>{error}</Alert>}

        <div className="card table-card" aria-busy={loading}>
          {loading ? (
            <EmptyState>Memuat data...</EmptyState>
          ) : entities.length === 0 ? (
            <EmptyState>Tidak ada entitas yang cocok. Tambahkan entitas baru melalui formulir.</EmptyState>
          ) : (
            <>
              <SortControl options={ENTITY_COLUMNS} sort={sort} onChange={setSort} />
              <EntityTable entities={entities} sort={sort} onSort={toggle} />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
