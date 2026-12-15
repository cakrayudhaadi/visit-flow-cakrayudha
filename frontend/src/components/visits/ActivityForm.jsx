import { useState } from 'react';
import { activityApi } from '../../api';
import { SEGMENTS } from '../../constants';
import useEntities from '../../hooks/useEntities.js';
import Alert from '../common/Alert.jsx';
import Field from '../common/Field.jsx';

const INITIAL = { segment: '', entityId: '', visitDate: '' };

export default function ActivityForm({ onSaved, onCancel }) {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const { entities, loading, error: entityError } = useEntities({ segment: form.segment }, Boolean(form.segment));

  const update = (name) => (e) => {
    const { value } = e.target;
    // Mengganti segmen mengosongkan entitas, karena daftar pilihannya berubah.
    setForm((f) => ({ ...f, [name]: value, ...(name === 'segment' && { entityId: '' }) }));
  };

  function validate() {
    const found = {};
    if (!form.segment) found.segment = 'Pilih segmen terlebih dahulu.';
    if (!form.entityId) found.entityId = 'Pilih entitas yang akan dikunjungi.';
    if (!form.visitDate) found.visitDate = 'Tanggal kunjungan wajib diisi.';
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await activityApi.create(form);
      onSaved();
    } catch (err) {
      setErrors(Object.keys(err.fields).length ? err.fields : { form: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {(errors.form || entityError) && <Alert>{errors.form || entityError}</Alert>}
      <Field label="Segmen" error={errors.segment}>
        <select value={form.segment} onChange={update('segment')} autoFocus>
          <option value="">Pilih segmen</option>
          {SEGMENTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Entitas" error={errors.entityId}>
        <select value={form.entityId} onChange={update('entityId')} disabled={!form.segment || loading}>
          <option value="">{form.segment ? (loading ? 'Memuat...' : 'Pilih entitas') : 'Pilih segmen dulu'}</option>
          {entities.map((e) => (
            <option key={e.id} value={e.id}>{e.name} ({e.type}, {e.region})</option>
          ))}
        </select>
      </Field>
      <Field label="Tanggal kunjungan" error={errors.visitDate}>
        <input type="date" value={form.visitDate} onChange={update('visitDate')} />
      </Field>
      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>Batal</button>
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan rencana'}</button>
      </div>
    </form>
  );
}
