import { useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

export function useBlocker(shouldBlock) {
  const navigate = useNavigate();

  const handleBlockNavigation = useCallback(
    (event) => {
      if (
        shouldBlock &&
        !window.confirm(
          "Hay un proceso de carga en curso. ¿Deseas salir de la página?"
        )
      ) {
        event.preventDefault();
      } else {
        navigate(event.target.location.pathname);
      }
    },
    [shouldBlock, navigate]
  );

  useEffect(() => {
    if (shouldBlock) {
      window.addEventListener("beforeunload", handleBlockNavigation);
      window.addEventListener("popstate", handleBlockNavigation);
    }

    return () => {
      window.removeEventListener("beforeunload", handleBlockNavigation);
      window.removeEventListener("popstate", handleBlockNavigation);
    };
  }, [shouldBlock, handleBlockNavigation]);

  return handleBlockNavigation;
}
