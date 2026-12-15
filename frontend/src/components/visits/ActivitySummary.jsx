export default function ActivitySummary({ summary }) {
  return (
    <p className="summary" aria-live="polite">
      <strong>{summary.total}</strong> kunjungan · <strong>{summary.visited}</strong> dikunjungi ·{' '}
      <strong>{summary.notVisited}</strong> belum
    </p>
  );
}
