import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getRequest,
  postRequest,
  putRequest,
} from "@src/services/axiosClient";

/* ==========================================================================
   CATÁLOGO DE ACTIVOS (catalogos/I/cat-activos - Solo GET)
   ========================================================================== */

export const getCatActivos = createAsyncThunk(
  "surtidos/GET_CAT_ACTIVOS",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/cat-activos`, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

/* ==========================================================================
   SURTIDOS DE COMBUSTIBLE (catalogos/I/surtidos)
   ========================================================================== */

export const getSurtidos = createAsyncThunk(
  "surtidos/GET_SURTIDOS",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/surtidos`, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const postCrearSurtido = createAsyncThunk(
  "surtidos/POST_CREAR_SURTIDO",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await postRequest(`catalogos/I/surtidos`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const putCancelarSurtido = createAsyncThunk(
  "surtidos/PUT_CANCELAR_SURTIDO",
  async ({ id, motivoCancelacion }, { rejectWithValue }) => {
    try {
      const response = await putRequest(`catalogos/I/surtidos/${id}/cancelar`, {
        motivoCancelacion,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

const surtidosSlice = createSlice({
  name: "surtidos",
  initialState: {
    surtidos: [],
    activos: [],
    loading: false,
    error: null,
  },
  reducers: {},
});

export default surtidosSlice.reducer;