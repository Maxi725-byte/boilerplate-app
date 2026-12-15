import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  deleteRequest,
  getRequest,
  postRequest,
  putRequest,
} from "@src/services/axiosClient";

// Obtener catálogo de desarrollos / obras (GET /I/desarrollos)
export const getCatDesarrollos = createAsyncThunk(
  "solicitudesSemanales/GET_CAT_DESARROLLOS",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `catalogos/I/desarrollos`,
        params
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Obtener bolsas de saldos disponibles (GET /I/saldos)
export const getSaldosDisponibles = createAsyncThunk(
  "solicitudesSemanales/GET_SALDOS_DISPONIBLES",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `catalogos/I/saldos`,
        params
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);
// Obtener lista de solicitudes semanales
export const getSolicitudesSemanales = createAsyncThunk(
  "solicitudesSemanales/GET_SOLICITUDES_SEMANALES",
  async (data = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `catalogos/I/solicitudes-semanales`,
        data
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Obtener solicitudes filtradas por período (Coincide con GET /I/solicitudes-semanales/periodo/:idPeriodo)
export const getSolicitudesPorPeriodo = createAsyncThunk(
  "solicitudesSemanales/GET_SOLICITUDES_POR_PERIODO",
  async (idPeriodo, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `catalogos/I/solicitudes-semanales/periodo/${idPeriodo}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Registrar solicitud semanal
export const postSolicitudSemanal = createAsyncThunk(
  "solicitudesSemanales/POST_SOLICITUD_SEMANAL",
  async (data, { rejectWithValue }) => {
    try {
      const response = await postRequest(
        "catalogos/I/solicitudes-semanales",
        data
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Actualizar solicitud semanal
export const putSolicitudSemanal = createAsyncThunk(
  "solicitudesSemanales/PUT_SOLICITUD_SEMANAL",
  async (data, { rejectWithValue }) => {
    try {
      const response = await putRequest(
        `catalogos/I/solicitudes-semanales/${data.idMaqintSolicitud}`,
        data
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Revisar solicitud semanal (Aprobar / Rechazar / Ajustar)
export const putRevisarSolicitudSemanal = createAsyncThunk(
  "solicitudesSemanales/PUT_REVISAR_SOLICITUD_SEMANAL",
  async (data, { rejectWithValue }) => {
    try {
      const response = await putRequest(
        `catalogos/I/solicitudes-semanales/revisar/${data.idMaqintSolicitud}`,
        data
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Eliminar solicitud semanal
export const deleteSolicitudSemanal = createAsyncThunk(
  "solicitudesSemanales/DELETE_SOLICITUD_SEMANAL",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteRequest(
        `catalogos/I/solicitudes-semanales/${id}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

const solicitudesSemanalesSlice = createSlice({
  name: "solicitudesSemanales",
  initialState: {
    solicitudesSemanales: [],
    loading: false,
    error: null,
  },
  reducers: {},
});

export default solicitudesSemanalesSlice.reducer;