import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Remonte en haut de la page à chaque changement de page (sinon on arrive au milieu). */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
