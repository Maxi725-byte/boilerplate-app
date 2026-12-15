import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";

const useReloadPageViewer = () => {
  const [isPageVisible, setIsPageVisible] = useState(!document.hidden);
  const isUpdatedRef = useRef(false);
  const updateTimeoutRef = useRef(null);

  const handleVisibilityChange = () => {
    setIsPageVisible(!document.hidden);
  };

  useEffect(() => {
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isPageVisible) {
      const haveLastUpdate = localStorage.getItem("haveLastUpdate");

      if (haveLastUpdate === "false" && !isUpdatedRef.current) {
        toast.success("La vista se recargara automatica", {
          duration: 2000,
          icon: "🔄",
          position: "top-center",
          style: {
            letterSpacing: "0.25px",
            borderRadius: "10px",
            background: "#111",
            color: "#fff",
          },
        });

        updateTimeoutRef.current = setTimeout(() => {
          localStorage.setItem("haveLastUpdate", "true");
          isUpdatedRef.current = true;
          window.location.reload();
        }, 1500); // 1 segundo de espera antes de recargar
      } else {
        localStorage.setItem("haveLastUpdate", "true");
      }
    } else {
      localStorage.setItem("haveLastUpdate", "false");
      isUpdatedRef.current = false;
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
        updateTimeoutRef.current = null;
      }
    }
  }, [isPageVisible]);

  return isPageVisible;
};

export default useReloadPageViewer;
