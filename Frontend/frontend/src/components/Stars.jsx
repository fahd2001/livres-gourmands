/** Note sur 5 avec demi-étoiles, lisible aussi par les lecteurs d'écran. */
export default function Stars({ note, nbAvis }) {
  if (!note) return null;
  const rounded = Math.round(note * 2) / 2;
  return (
    <span className="lg-stars" aria-label={`Note : ${note.toLocaleString("fr-CA")} sur 5${nbAvis ? `, ${nbAvis} avis` : ""}`}>
      <span aria-hidden="true" className="lg-stars-icons">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={i <= rounded ? "on" : i - 0.5 === rounded ? "half" : ""}>★</span>
        ))}
      </span>
      <span className="lg-stars-text" aria-hidden="true">
        {note.toLocaleString("fr-CA")}{nbAvis ? ` (${nbAvis})` : ""}
      </span>
    </span>
  );
}
