import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../utils/api";

// Loads one API address and loads again when the address changes.
// `data` keeps the last good answer while a new one loads or after it fails,
// so check isLoading and error before showing it as current.
export function useApiData(path) {
  const [attempt, setAttempt] = useState(1);
  const [answer, setAnswer] = useState({ request: "", data: null, error: "", status: null });

  // Saved with each answer, so we know if the answer belongs to the current address
  const request = `${attempt} ${path}`;

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const { data } = await api.get(path);
        if (ignore) return;
        setAnswer({ request, data, error: "", status: null });
      } catch (error) {
        if (ignore) return;
        const status = error.response?.status ?? null;
        setAnswer((previous) => ({ ...previous, request, error: getErrorMessage(error), status }));
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [path, request]);

  const reload = () => setAttempt((current) => current + 1);

  return {
    data: answer.data,
    error: answer.error,
    status: answer.status,
    isLoading: answer.request !== request,
    reload,
  };
}
