import { useState } from "react";

/**
 * Sélecteur de quantité : boutons − et + bornés entre 1 et max.
 * Le champ accepte la saisie au clavier ; une valeur vide ou invalide est corrigée
 * quand on quitte le champ, au lieu de supprimer l'article pendant la frappe.
 */
export default function QuantityStepper({ value, max, onChange, label = "Quantité", size = "" }) {
  const [draft, setDraft] = useState(null);
  const commit = (raw) => {
    const n = Math.trunc(Number(raw));
    const next = Number.isFinite(n) && n >= 1 ? Math.min(n, max) : value;
    setDraft(null);
    if (next !== value) onChange(next);
  };
  return (
    <div className={`input-group lg-stepper ${size ? `input-group-${size}` : ""}`} role="group" aria-label={label}>
      <button type="button" className="btn btn-outline-secondary" onClick={() => onChange(value - 1)}
        disabled={value <= 1} aria-label="Diminuer la quantité">−</button>
      <input type="number" className="form-control text-center" inputMode="numeric" min="1" max={max}
        aria-label={label} value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
      <button type="button" className="btn btn-outline-secondary" onClick={() => onChange(value + 1)}
        disabled={value >= max} aria-label="Augmenter la quantité">+</button>
    </div>
  );
}
