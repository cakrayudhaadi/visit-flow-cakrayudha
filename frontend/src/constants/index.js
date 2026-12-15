export const SEGMENTS = ['B2G', 'B2B'];
export const ENTITY_TYPES = ['Instansi', 'Perusahaan', 'Yayasan'];

export const STATUS_LABEL = {
  VISITED: 'Dikunjungi',
  NOT_VISITED: 'Belum dikunjungi',
};

export const EMPTY_FILTERS = { search: '', segment: '', status: '', from: '', to: '' };
export const EMPTY_SUMMARY = { total: 0, visited: 0, notVisited: 0 };

export const ACTIVITY_COLUMNS = [
  { key: 'entityName', label: 'Entitas' },
  { key: 'segment', label: 'Segmen' },
  { key: 'region', label: 'Wilayah' },
  { key: 'visitDate', label: 'Tanggal' },
  { key: 'salesName', label: 'Sales' },
  { key: 'status', label: 'Status' },
];
export const ENTITY_COLUMNS = [
  { key: 'name', label: 'Nama' },
  { key: 'type', label: 'Jenis' },
  { key: 'segment', label: 'Segmen' },
  { key: 'region', label: 'Wilayah' },
];
export const DEFAULT_ACTIVITY_SORT = { sortBy: 'visitDate', order: 'asc' };
export const DEFAULT_ENTITY_SORT = { sortBy: 'name', order: 'asc' };

export const VIEWS = [
  { id: 'visits', label: 'Kunjungan' },
  { id: 'entities', label: 'Entitas' },
];
