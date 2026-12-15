import axios from "axios";
import toast from "react-hot-toast";

const axiosSocket = axios.create();

axiosSocket.defaults.baseURL =
  import.meta.env.VITE_CONTABILIDAD_APP_API_SOCKET_AXIOS;

axiosSocket.defaults.headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Credentials": true,

  Accept: "*/*",
};

export function getRequest(URL, params = []) {
  return new Promise((resolve, reject) => {
    axiosSocket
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

export function postRequest(URL, data = {}) {
  return new Promise((resolve, reject) => {
    axiosSocket
      .post(URL, data, {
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

axiosSocket.interceptors.request.use(
  function (request) {
    request.headers["Authorization"] = `Bearer ${localStorage.getItem(
      "token"
    )}`;
    return request;
  },
  null,
  { synchronous: true }
);

axiosSocket.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    if (error.response.status === 401) {
      localStorage.clear();
      localStorage.clear();
      toast.error("Sesión expirada, por favor inicia sesión nuevamente", {
        theme: "colored",
        autoClose: 3000,
      });

      setTimeout(() => {
        window.location.href = "/";
      }, 3500);
    }
    return Promise.reject(error);
  }
);
