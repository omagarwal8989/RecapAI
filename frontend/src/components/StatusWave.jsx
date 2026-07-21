export default function StatusWave({ status }) {
  const cls = status === "processing" || status === "pending" ? status : status;
  return (
    <div className={`wave ${cls}`} aria-label={`Status: ${status}`}>
      <span></span>
      <span></span>
      <span></span>
      <span></span>
      <span></span>
    </div>
  );
}
