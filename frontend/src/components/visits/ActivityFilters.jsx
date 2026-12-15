import { SEGMENTS, STATUS_LABEL } from '../../constants';
import Field from '../common/Field.jsx';

export default function ActivityFilters({ filters, onChange, onReset, hasFilters }) {
  const bind = (name) => ({
    value: filters[name],
    onChange: (e) => onChange({ ...filters, [name]: e.target.value }),
  });

  return (
    <section className="card filters" aria-label="Filter kunjungan">
      <Field label="Cari entitas">
        <input placeholder="Nama entitas" {...bind('search')} />
      </Field>
      <Field label="Segmen">
        <select {...bind('segment')}>
          <option value="">Semua</option>
          {SEGMENTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Status">
        <select {...bind('status')}>
          <option value="">Semua</option>
          {Object.entries(STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </Field>
      <Field label="Dari tanggal">
        <input type="date" {...bind('from')} />
      </Field>
      <Field label="Sampai tanggal">
        <input type="date" {...bind('to')} />
      </Field>
      <button className="btn" onClick={onReset} disabled={!hasFilters}>Reset filter</button>
    </section>
  );
}
