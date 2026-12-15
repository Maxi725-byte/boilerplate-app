import Cookies from "js-cookie";
import axios from "axios";

const axiosClient = axios.create();

axiosClient.defaults.baseURL =
  import.meta.env.VITE_CONTABILIDAD_APP_API_HELPDESK;

axiosClient.defaults.headers = {
  "Content-Type": "multipart/form-data",
  "Access-Control-Allow-Credentials": true,

  Accept: "*/*",
};
export function postFormData(URL, payload) {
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

axiosClient.interceptors.request.use(
  function (request) {
    const TOKEN = Cookies.get(import.meta.env.VITE_CONTABILIDAD_APP_NAME_TOKEN);

    request.headers["Authorization"] = `Bearer ${TOKEN}`;
    return request;
  },
  null,
  { synchronous: true }
);
