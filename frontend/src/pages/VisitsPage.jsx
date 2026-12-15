import { useCallback, useState } from 'react';
import { activityApi } from '../api';
import { ACTIVITY_COLUMNS, DEFAULT_ACTIVITY_SORT, EMPTY_FILTERS } from '../constants';
import useActivities from '../hooks/useActivities.js';
import useSort from '../hooks/useSort.js';
import Alert from '../components/common/Alert.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import SortControl from '../components/common/SortControl.jsx';
import ActivityFilters from '../components/visits/ActivityFilters.jsx';
import ActivityForm from '../components/visits/ActivityForm.jsx';
import ActivitySummary from '../components/visits/ActivitySummary.jsx';
import ActivityTable from '../components/visits/ActivityTable.jsx';

export default function VisitsPage({ user }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [modalOpen, setModalOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const { sort, setSort, toggle } = useSort(DEFAULT_ACTIVITY_SORT);
  const { data, summary, loading, error, rangeInvalid, reload } = useActivities(filters, sort);

  const hasFilters = Object.values(filters).some(Boolean);
  const closeModal = useCallback(() => setModalOpen(false), []);

  async function toggleStatus(activity) {
    setBusyId(activity.id);
    setActionError('');
    try {
      await activityApi.updateStatus(activity.id, activity.status === 'VISITED' ? 'NOT_VISITED' : 'VISITED');
      await reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function handleSaved() {
    setModalOpen(false);
    setNotice('Rencana kunjungan berhasil ditambahkan.');
    reload();
  }

  return (
    <>
      <ActivityFilters filters={filters} onChange={setFilters} onReset={() => setFilters(EMPTY_FILTERS)} hasFilters={hasFilters} />

      {rangeInvalid && <Alert>Tanggal akhir tidak boleh sebelum tanggal mulai.</Alert>}
      {notice && <Alert variant="success" action={<button className="btn btn-link" onClick={() => setNotice('')}>Tutup</button>}>{notice}</Alert>}
      {(error || actionError) && <Alert action={<button className="btn btn-link" onClick={reload}>Coba lagi</button>}>{error || actionError}</Alert>}

      <div className="toolbar">
        <ActivitySummary summary={summary} />
        <button className="btn btn-primary" onClick={() => { setNotice(''); setModalOpen(true); }}>Tambah rencana</button>
      </div>

      <section className="card table-card" aria-busy={loading}>
        {loading ? (
          <EmptyState>Memuat data...</EmptyState>
        ) : data.length === 0 ? (
          <EmptyState>
            {hasFilters
              ? 'Tidak ada kunjungan yang cocok dengan filter. Ubah atau reset filter untuk melihat data lain.'
              : 'Belum ada rencana kunjungan. Klik "Tambah rencana" untuk memulai.'}
          </EmptyState>
        ) : (
          <>
            <SortControl options={ACTIVITY_COLUMNS} sort={sort} onChange={setSort} />
            <ActivityTable activities={data} user={user} busyId={busyId} sort={sort} onSort={toggle} onToggle={toggleStatus} />
          </>
        )}
      </section>

      {modalOpen && (
        <Modal title="Tambah rencana kunjungan" onClose={closeModal}>
          <ActivityForm onSaved={handleSaved} onCancel={closeModal} />
        </Modal>
      )}
    </>
  );
}
