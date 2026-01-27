export default function Loader({ label }: { label?: string }) {
  return (
    <div className="d-flex align-items-center gap-2">
      <div className="spinner-border" role="status" aria-label="loading" />
      {label && <span>{label}</span>}
    </div>
  );
}
