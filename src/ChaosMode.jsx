export default function ChaosMode({ enabled, onChange, price, value, name }) {
  return (
    <div className="chaos-mode">
      <button
        type="button"
        className={`chaos-toggle ${enabled ? "chaos-on" : ""}`}
        role="switch"
        aria-checked={enabled}
        aria-label={`Chaos Mode for ${name}`}
        onClick={() => onChange(!enabled)}
      >
        <span>Chaos Mode: Send me the most random stuff you’ve got.</span>
        <strong>{enabled ? "ON" : "OFF"}</strong>
      </button>
      <p>
        {enabled
          ? "Chaos unlocked. Whoever packs this has some explaining to do."
          : `Request an extra-random mix. Still $${price} with $${value}+ in retail value.`}
      </p>
    </div>
  );
}
