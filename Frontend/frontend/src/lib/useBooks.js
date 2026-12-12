import { useEffect, useState } from "react";
import { errorMessage, getOuvrages } from "../api/client";

/** Charge le catalogue une fois ; `reload` permet de réessayer après une erreur. */
export function useBooks() {
  const [state, setState] = useState({ books: [], loading: true, error: "" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    getOuvrages()
      .then((books) => alive && setState({ books, loading: false, error: "" }))
      .catch((err) => alive && setState({ books: [], loading: false, error: errorMessage(err, "Impossible de charger le catalogue.") }));
    return () => { alive = false; };
  }, [attempt]);

  return {
    ...state,
    reload: () => {
      setState((s) => ({ ...s, loading: true, error: "" }));
      setAttempt((a) => a + 1);
    },
  };
}
