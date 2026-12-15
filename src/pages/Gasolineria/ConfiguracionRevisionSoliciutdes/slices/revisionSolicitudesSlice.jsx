import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getRequest, putRequest } from "../../../../services/axiosClient";

// GET
export const getSolicitudesRevision = createAsyncThunk(
  "revisionSolicitudes/GET_SOLICITUDES_REVISION",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getRequest("catalogos/I/solicitudes-semanales", params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// PUT
export const putRevisarSolicitud = createAsyncThunk(
  "revisionSolicitudes/PUT_REVISAR_SOLICITUD",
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

const revisionSolicitudesSlice = createSlice({
  name: "revisionSolicitudes",
  initialState: {
    loading: false,
    loadingAccion: false,
    solicitudesRevision: [],
    paginacion: { total: 0, pagina: 1, limit: 10 },
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // GET
      .addCase(getSolicitudesRevision.pending, (state) => {
        state.loading = true;
      })
      .addCase(getSolicitudesRevision.fulfilled, (state, action) => {
        state.loading = false;
        state.solicitudesRevision = action.payload?.data?.solicitudesSemanales || action.payload?.data || [];
        state.paginacion = action.payload?.data?.paginacion || state.paginacion;
      })
      .addCase(getSolicitudesRevision.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // PUT
      .addCase(putRevisarSolicitud.pending, (state) => {
        state.loadingAccion = true;
      })
      .addCase(putRevisarSolicitud.fulfilled, (state) => {
        state.loadingAccion = false;
      })
      .addCase(putRevisarSolicitud.rejected, (state, action) => {
        state.loadingAccion = false;
        state.error = action.payload;
      });
  },
});

export default revisionSolicitudesSlice.reducer;