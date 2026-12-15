import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  deleteRequest,
  getRequest,
  postRequest,
  putRequest,
} from "@src/services/axiosClient";

/* ==========================================================================
   DISPERSIONES SÍ VALE (catalogos/I/dispersiones-sivale)
   ========================================================================== */

export const getDispersionesSivale = createAsyncThunk(
  "dispersionesSivale/GET_DISPERSIONES",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/dispersiones-sivale`, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const postCrearDispersionSivale = createAsyncThunk(
  "dispersionesSivale/POST_CREAR_DISPERSION",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await postRequest(`catalogos/I/dispersiones-sivale`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const putActualizarDispersionSivale = createAsyncThunk(
  "dispersionesSivale/PUT_ACTUALIZAR_DISPERSION",
  async (payload, { rejectWithValue }) => {
    try {
      const idTarget = payload?.id || payload?.idDispersion || payload?.id_dispersion;
      const response = await putRequest(
        `catalogos/I/dispersiones-sivale/${idTarget}`,
        payload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const deleteEliminarDispersionSivale = createAsyncThunk(
  "dispersionesSivale/DELETE_ELIMINAR_DISPERSION",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteRequest(`catalogos/I/dispersiones-sivale/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

/* ==========================================================================
   TARJETAS SÍ VALE (catalogos/I/tarjetas-sivale)
   ========================================================================== */

export const getTarjetasSivale = createAsyncThunk(
  "dispersionesSivale/GET_TARJETAS",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/tarjetas-sivale`, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const postCrearTarjetaSivale = createAsyncThunk(
  "dispersionesSivale/POST_CREAR_TARJETA",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await postRequest(`catalogos/I/tarjetas-sivale`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const putActualizarTarjetaSivale = createAsyncThunk(
  "dispersionesSivale/PUT_ACTUALIZAR_TARJETA",
  async (payload, { rejectWithValue }) => {
    try {
      const idTarget =
        payload?.id || payload?.idMaqintTarjeta || payload?.id_maqint_tarjeta;
      const response = await putRequest(
        `catalogos/I/tarjetas-sivale/${idTarget}`,
        payload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

const dispersionesSivaleSlice = createSlice({
  name: "dispersionesSivale",
  initialState: {
    dispersiones: [],
    tarjetas: [],
    loading: false,
    error: null,
  },
  reducers: {},
});

export default dispersionesSivaleSlice.reducer;