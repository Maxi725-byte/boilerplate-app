import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
// import toast from "react-hot-toast";

const axiosClient = axios.create();

axiosClient.defaults.baseURL =
  import.meta.env.VITE_CONTABILIDAD_APP_API_URL_AUTH;

axiosClient.defaults.headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Credentials": true,

  Accept: "*/*",
};

export function postRequest(URL, payload) {
  return new Promise((resolve, reject) => {
    axiosClient
      .post(`/${URL}`, payload)
      .then((response) => {
        resolve(response);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

export function getRequest(URL, params = []) {
  return new Promise((resolve, reject) => {
    axiosClient
      .get(URL, {
        params,
        // validateStatus: (status) => status <= 400,
      })
      .then((response) => {
        resolve(response);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

axiosClient.interceptors.request.use(
  function (request) {
    const TOKEN = Cookies.get(import.meta.env.VITE_CONTABILIDAD_APP_NAME_TOKEN);

    request.headers["Authorization"] = `Bearer ${TOKEN}`;
    return request;
  },
  null,
  { synchronous: true }
);

axiosClient.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    localStorage.removeItem("idcatDesarrollos");
    localStorage.removeItem("descripcionDesarrollo");

    if (!error.response) {
      if (
        error.message &&
        error.message.toLowerCase().includes("network error")
      ) {
        if (!localStorage.getItem("offline")) {
          toast.error("Error de conexión. Verifique su conexión a internet", {
            theme: "colored",
            autoClose: 6000,
            icon: "📡",
          });
        }
      }
    }

    if (error.response.status === 401) {
      Cookies.remove(import.meta.env.VITE_CONTABILIDAD_APP_NAME_TOKEN);
      toast.error("Sesión expirada, por favor inicia sesión nuevamente", {
        theme: "colored",
        autoClose: 4000,
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 4500);
    }
    return Promise.reject(error);
  }
);
