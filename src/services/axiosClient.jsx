import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
const axiosClient = axios.create();

axiosClient.defaults.baseURL = import.meta.env.VITE_CONTABILIDAD_APP_API;

axiosClient.defaults.headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Credentials": true,

  Accept: "*/*",
};

export function getRequest(URL, params = []) {
  return new Promise((resolve, reject) => {
    axiosClient
      .get(URL, {
        params,
        validateStatus: (status) => status <= 400,
      })
      .then((response) => {
        resolve(response);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

export function postRequest(URL, payload) {
  axiosClient.defaults.headers = {
    ...axiosClient.defaults.headers,
    "Content-Type": "application/json",
  };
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

export function postFormData(URL, payload) {
  axiosClient.defaults.headers = {
    ...axiosClient.defaults.headers,
    "Content-Type": "multipart/form-data",
  };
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

export function putRequest(URL, payload) {
  axiosClient.defaults.headers = {
    ...axiosClient.defaults.headers,
    "Content-Type": "application/json",
  };
  return new Promise((resolve, reject) => {
    axiosClient
      .put(`/${URL}`, payload)
      .then((response) => {
        resolve(response);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

export function putFormData(URL, payload) {
  axiosClient.defaults.headers = {
    ...axiosClient.defaults.headers,
    "Content-Type": "multipart/form-data",
  };
  return new Promise((resolve, reject) => {
    axiosClient
      .put(`/${URL}`, payload)
      .then((response) => {
        resolve(response);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

export function deleteRequest(URL) {
  return new Promise((resolve, reject) => {
    axiosClient
      .delete(`/${URL}`)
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
    console.log("error", error);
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
      localStorage.clear();
      Cookies.remove(import.meta.env.VITE_CONTABILIDAD_APP_NAME_TOKEN);

      toast.error("Sesión expirada, por favor inicia sesión nuevamente", {
        theme: "colored",
        autoClose: 7000,
      });

      setTimeout(() => {
        window.location.href = "/";
      }, 7500);
    }
    return Promise.reject(error);
  }
);
