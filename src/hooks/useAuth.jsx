import { useEffect, useState, useContext, createContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  login,
  logout,
  signinGoogle,
  getMenus,
  unregisterServiceWorker,
} from "@src/slices/sessionSlice";
import { toast } from "sonner";
// import toast from "react-hot-toast";
// import { useSocketNotification } from "./useSocketNotification";

const authContext = createContext();

export function ProviderAuth({ children }) {
  const auth = useProvideAuth();
  return <authContext.Provider value={auth}>{children}</authContext.Provider>;
}

export const useAuth = () => {
  return useContext(authContext);
};

function useProvideAuth() {
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const userLogged = useSelector((state) => state.session?.isAuth);

  // const { functionToSubscribe } = useSocketNotification();

  useEffect(() => {
    if (userLogged) {
      setIsAuth(true);
      handleGetMenus();
    }
  }, []);

  const signin = async (data) => {
    setLoading(true);
    const id = toast.loading("Validando datos...");

    try {
      await dispatch(login(data)).unwrap();

      toast.success("Datos correctos", {
        id: id,
      });

      setLoading(false);

      setTimeout(() => {
        window.location.href = "/inicio";
      }, 500);
    } catch (error) {
      console.log(error);
      setLoading(false);

      setTimeout(() => {
        toast.error(error.message, {
          id: id,
        });
      }, 1000);
    }
  };

  const handleGetMenus = async () => {
    try {
      const response = await dispatch(getMenus()).unwrap();
      const { data } = response;

      const descPerfil = data.user.descPerfil;
      localStorage.setItem("descPerfil", descPerfil);

      const idRol = data.user.idRol;
      localStorage.setItem("userInfoRol", idRol);
    } catch (error) {
      console.log(error);
      setTimeout(() => {
        toast.error(error.message);
      }, 1000);
    }
  };

  const handleSigninGoogle = async () => {
    try {
      const response = await dispatch(
        signinGoogle({
          app: import.meta.env.VITE_RH_APP_NAME_GOOGLE,
        })
      ).unwrap();
      const { data } = response;

      setTimeout(() => {
        window.location.href = data;
      }, 300);
    } catch (error) {
      console.log(error);
      setTimeout(() => {
        toast.error(error.message);
      }, 1000);
    }
  };

  const signout = async () => {
    if ("serviceWorker" in navigator) {
      await dispatch(unregisterServiceWorker()).unwrap();
    }
    dispatch(logout());
  };

  return { isAuth, loading, signin, signout, handleSigninGoogle };
}
