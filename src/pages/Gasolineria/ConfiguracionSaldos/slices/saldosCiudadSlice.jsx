import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  deleteRequest,
  getRequest,
  postRequest,
  putRequest,
} from "@src/services/axiosClient";

// Obtener lista de saldos (GET /I/saldos)
export const getSaldos = createAsyncThunk(
  "saldosCiudad/GET_SALDOS",
  async (parametrosConsulta = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `catalogos/I/saldos`,
        parametrosConsulta
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Obtener un saldo por ID (GET /I/saldos/:id)
export const getSaldoPorId = createAsyncThunk(
  "saldosCiudad/GET_SALDO_POR_ID",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/saldos/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Crear saldo / bolsa (POST /I/saldos)
export const postCrearSaldo = createAsyncThunk(
  "saldosCiudad/POST_CREAR_SALDO",
  async (datosSaldo, { rejectWithValue }) => {
    try {
      const response = await postRequest(`catalogos/I/saldos`, datosSaldo);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Actualizar saldo / bolsa (PUT /I/saldos/:id)
export const putActualizarSaldo = createAsyncThunk(
  "saldosCiudad/PUT_ACTUALIZAR_SALDO",
  async (datosPayload, { rejectWithValue }) => {
    try {
      const idTarget =
        datosPayload?.id ||
        datosPayload?.idMaqintSaldo ||
        datosPayload?.id_maqint_saldo;

      const response = await putRequest(
        `catalogos/I/saldos/${idTarget}`,
        datosPayload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Eliminar saldo / bolsa (DELETE /I/saldos/:id)
export const deleteEliminarSaldo = createAsyncThunk(
  "saldosCiudad/DELETE_ELIMINAR_SALDO",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteRequest(`catalogos/I/saldos/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

const ConfiguracionSaldosCiudadSlice = createSlice({
  name: "saldosCiudad",
  initialState: {
    saldos: [],
    loading: false,
    error: null,
  },
  reducers: {},
});

export default ConfiguracionSaldosCiudadSlice.reducer;