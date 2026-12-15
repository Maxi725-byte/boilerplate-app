import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getRequest, putRequest } from "../services/axiosClient";

const initialState = {
  notificaciones: 0,
  listaNotificaciones: {
    notificaciones: [],
    paginacion: {},
    loading: false,
  },
};

export const fetchGetNotificacionesSlice = createAsyncThunk(
  "notificaciones/NOTIFICAR",
  async (data, { rejectWithValue }) => {
    try {
      const response = await getRequest("notificaciones", data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const fetchPutReadNotificationSlice = createAsyncThunk(
  "notificaciones/READ",
  async (data, { rejectWithValue }) => {
    try {
      const response = await putRequest(`notificaciones/leer/${data.id}`, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const activateNotification = createAsyncThunk(
  "notificaciones/ACTIVAR",
  async (_, { rejectWithValue }) => {
    try {
      const number = 1;
      return number;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const notificacionesSlice = createSlice({
  name: "notificaciones",
  initialState: initialState,
  reducers: {
    cleanNotifications: (state) => {
      state.notificaciones = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGetNotificacionesSlice.pending, (state) => {
        state.listaNotificaciones.loading = true;
      })
      .addCase(fetchGetNotificacionesSlice.fulfilled, (state, action) => {
        state.listaNotificaciones.notificaciones =
          action.payload.notificaciones;
        state.listaNotificaciones.paginacion = action.payload.paginacion;
        state.listaNotificaciones.loading = false;
      })
      .addCase(fetchGetNotificacionesSlice.rejected, (state) => {
        state.listaNotificaciones.loading = false;
      })
      .addCase(activateNotification.fulfilled, (state, action) => {
        state;
        state.notificaciones = state.notificaciones + action.payload;
      });
  },
});

export const { cleanNotifications } = notificacionesSlice.actions;

export default notificacionesSlice.reducer;
