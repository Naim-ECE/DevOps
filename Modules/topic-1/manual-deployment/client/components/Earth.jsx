// Spinning Earth made of two texture strips moved with transform only (compositor-friendly, no repaint).
export default function Earth({ className = '' }) {
  return (
    <div className={`earth ${className}`} aria-hidden="true">
      <div className="earth-map" />
      <div className="earth-clouds" />
      <div className="earth-shade" />
    </div>
  );
}
