import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  deleteRequest,
  getRequest,
  postRequest,
  putRequest,
} from "@src/services/axiosClient";

// Obtener lista de tipos de combustible
export const getTiposCombustible = createAsyncThunk(
  "tiposCombustible/GET_TIPOS_COMBUSTIBLE",
  async (parametrosConsulta = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `catalogos/I/combustibles/tipos`,
        parametrosConsulta,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  },
);

// Obtener un tipo de combustible por ID
export const getTipoCombustible = createAsyncThunk(
  "tiposCombustible/GET_TIPO_COMBUSTIBLE",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/combustibles/tipos/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  },
);

// Registrar tipo de combustible
export const postTipoCombustible = createAsyncThunk(
  "tiposCombustible/POST_TIPO_COMBUSTIBLE",
  async (datosTipoCombustible, { rejectWithValue }) => {
    try {
      const response = await postRequest(
        `catalogos/I/combustibles/tipos`,
        datosTipoCombustible,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  },
);

// Actualizar tipo de combustible
export const putTipoCombustible = createAsyncThunk(
  "tiposCombustible/PUT_TIPO_COMBUSTIBLE",
  async (datosPayload, { rejectWithValue }) => {
    try {
      // Extrae de forma segura el ID sin importar la convención del objeto traído
      const idTarget =
        datosPayload?.id ||
        datosPayload?.idMaqintCatTipoCombustible ||
        datosPayload?.id_maqint_cat_tipo_combustible;

      const response = await putRequest(
        `catalogos/I/combustibles/tipos/${idTarget}`,
        datosPayload,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  },
);

// Eliminar tipo de combustible
export const deleteTipoCombustible = createAsyncThunk(
  "tiposCombustible/DELETE_TIPO_COMBUSTIBLE",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteRequest(
        `catalogos/I/combustibles/tipos/${id}`,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  },
);