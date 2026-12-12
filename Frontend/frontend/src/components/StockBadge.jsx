/** Disponibilité du livre en mots, plutôt qu'un simple chiffre. */
export default function StockBadge({ stock }) {
  if (stock == null) return null;
  if (stock === 0) return <span className="lg-stock lg-stock-out">Épuisé</span>;
  if (stock <= 3) return <span className="lg-stock lg-stock-low">Plus que {stock} en stock</span>;
  return <span className="lg-stock">En stock</span>;
}
