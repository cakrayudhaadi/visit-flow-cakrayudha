import { useState } from 'react';
import { entityApi } from '../../api';
import { ENTITY_TYPES, SEGMENTS } from '../../constants';
import Alert from '../common/Alert.jsx';
import Field from '../common/Field.jsx';

const INITIAL = { name: '', type: '', segment: '', region: '' };

export default function EntityForm({ onSaved }) {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  function validate() {
    const found = {};
    if (!form.name.trim()) found.name = 'Nama entitas wajib diisi.';
    if (!form.type) found.type = 'Pilih jenis entitas.';
    if (!form.segment) found.segment = 'Pilih segmen.';
    if (!form.region.trim()) found.region = 'Wilayah wajib diisi.';
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const entity = await entityApi.create(form);
      setForm(INITIAL);
      onSaved(entity);
    } catch (err) {
      setErrors(Object.keys(err.fields).length ? err.fields : { form: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {errors.form && <Alert>{errors.form}</Alert>}
      <Field label="Nama entitas" error={errors.name}>
        <input placeholder="Contoh: Balai Desa Cibiru" {...bind('name')} />
      </Field>
      <div className="form-row">
        <Field label="Jenis" error={errors.type}>
          <select {...bind('type')}>
            <option value="">Pilih jenis</option>
            {ENTITY_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Segmen" error={errors.segment}>
          <select {...bind('segment')}>
            <option value="">Pilih segmen</option>
            {SEGMENTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Wilayah" error={errors.region}>
        <input placeholder="Contoh: Bandung" {...bind('region')} />
      </Field>
      <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan entitas'}</button>
    </form>
  );
}
