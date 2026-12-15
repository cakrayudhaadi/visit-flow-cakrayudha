import crypto from 'crypto';

const hashPassword = (pw) => {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(pw, salt, 32).toString('hex')}`;
};

// Data seed fiktif. Semua data disimpan di memori proses (hilang saat server restart).
const entities = [
  { id: 'ent-001', name: 'Kantor Layanan Melati', type: 'Instansi', segment: 'B2G', region: 'Bandung' },
  { id: 'ent-002', name: 'Toko Sinar Jaya', type: 'Perusahaan', segment: 'B2B', region: 'Jakarta' },
  { id: 'ent-003', name: 'Dinas Pendidikan Kota Cimahi', type: 'Instansi', segment: 'B2G', region: 'Cimahi' },
  { id: 'ent-004', name: 'PT Maju Bersama', type: 'Perusahaan', segment: 'B2B', region: 'Surabaya' },
  { id: 'ent-005', name: 'Rumah Sakit Melati Husada', type: 'Instansi', segment: 'B2G', region: 'Bandung' },
  { id: 'ent-006', name: 'Melati Mandiri', type: 'Perusahaan', segment: 'B2B', region: 'Bandung' },
  { id: 'ent-007', name: 'Kantor Kecamatan Sukasari', type: 'Instansi', segment: 'B2G', region: 'Bandung' },
  { id: 'ent-008', name: 'Koperasi Tani Makmur', type: 'Perusahaan', segment: 'B2B', region: 'Garut' },
  // Nama sama dengan ent-006, dibedakan oleh jenis entitas
  { id: 'ent-009', name: 'Melati Mandiri', type: 'Yayasan', segment: 'B2G', region: 'Bandung' },
];

// Entitas yang hanya ada di riwayat kunjungan (tidak ada di master data)
const historyOnly = {
  'hist-001': { name: 'Klinik Pratama Anggrek', type: 'Instansi', segment: 'B2G', region: 'Bandung' },
  'hist-002': { name: 'Warung Digital Nusantara', type: 'Perusahaan', segment: 'B2B', region: 'Depok' },
};

// [entityId, visitDate, status, salesId]
const seed = [
  ['ent-001', '2026-03-03', 'VISITED', 'usr-1'],
  ['ent-002', '2026-03-05', 'VISITED', 'usr-2'],
  ['ent-003', '2026-03-10', 'NOT_VISITED', 'usr-1'],
  ['ent-005', '2026-03-10', 'VISITED', 'usr-1'],
  ['ent-004', '2026-03-12', 'NOT_VISITED', 'usr-2'],
  ['ent-006', '2026-03-15', 'NOT_VISITED', 'usr-2'],
  ['ent-007', '2026-03-15', 'VISITED', 'usr-1'],
  ['ent-008', '2026-03-18', 'NOT_VISITED', 'usr-2'],
  ['ent-009', '2026-03-20', 'NOT_VISITED', 'usr-1'],
  ['ent-001', '2026-03-25', 'NOT_VISITED', 'usr-1'],
  ['hist-001', '2026-02-27', 'VISITED', 'usr-1'],
  ['hist-002', '2026-03-31', 'VISITED', 'usr-2'],
];

// Store baru untuk setiap pemanggilan, agar pengujian saling terisolasi.
function createStore() {
  const users = [
    { id: 'usr-1', username: 'rina', name: 'Rina Wulandari', role: 'sales', passwordHash: hashPassword('rina123') },
    { id: 'usr-2', username: 'budi', name: 'Budi Santoso', role: 'sales', passwordHash: hashPassword('budi123') },
    { id: 'usr-3', username: 'manager', name: 'Maya Pratama', role: 'manager', passwordHash: hashPassword('manager123') },
  ];
  const byId = Object.fromEntries(users.map((u) => [u.id, u]));
  const activities = seed.map(([entityId, visitDate, status, salesId], i) => {
    const e = entities.find((x) => x.id === entityId) || { ...historyOnly[entityId] };
    return {
      id: `act-${String(i + 1).padStart(3, '0')}`,
      entityId,
      entityName: e.name,
      entityType: e.type,
      segment: e.segment,
      region: e.region,
      visitDate,
      status,
      salesId,
      salesName: byId[salesId].name,
    };
  });
  return { users, entities: entities.map((e) => ({ ...e })), activities };
}
function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== '') {
    return process.env.JWT_SECRET;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production');
  }

  return crypto
    .createHash('sha256')
    .update('local-dev-only-jwt-secret')
    .digest('hex');
}

const key = (e) => `${e.name.trim().toLowerCase()}|${e.type.toLowerCase()}`;

function entityPool() {
    const pool = new Map();
    store.entities.forEach((e) => pool.set(key(e), { ...e, source: 'master' }));
    store.activities.forEach((a) => {
        const e = { id: a.entityId, name: a.entityName, type: a.entityType, segment: a.segment, region: a.region };
        if (!pool.has(key(e))) pool.set(key(e), { ...e, source: 'history' });
    });
    return [...pool.values()];
}

const store = createStore();
const secret = getJwtSecret();

export { key, entityPool, store, secret };
