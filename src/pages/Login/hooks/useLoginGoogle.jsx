import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { signinGoogleCallback } from "../../../slices/sessionSlice";
import { useDispatch } from "react-redux";
import { Button } from "@heroui/react";
import toast from "react-hot-toast";

export const useLoginGoogle = () => {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  const handleLoginGoogle = async () => {
    const code = searchParams.get("code");

    if (code) {
      const scope = searchParams.get("scope");
      const data = {
        code,
        scope,
        app: import.meta.env.VITE_RH_APP_NAME_GOOGLE,
      };

      try {
        await dispatch(signinGoogleCallback(data)).unwrap();
        setLoading(false);

        setTimeout(() => {
          window.location.href = "/inicio";
        }, 500);
      } catch (error) {
        console.log(error);
        toast(
          <div className="grid gap-3 text-center">
            <div>
              <i className="fas fa-warning fa-2xl text-danger text-center p-2"></i>
            </div>
            <h6 className="h-6">Error al iniciar sesión con Google</h6>
            <small>Contacte el área de desarollo</small>
            <Button
              color="primary"
              size="sm"
              onClick={() => (window.location.href = "/")}
            >
              Regresar al inicio de sesión
            </Button>
          </div>,
          {
            duration: 15000,
          }
        );
      }
    } else {
      window.location.href = "/";
    }
  };

  return {
    loading,
    handleLoginGoogle,
  };
};
