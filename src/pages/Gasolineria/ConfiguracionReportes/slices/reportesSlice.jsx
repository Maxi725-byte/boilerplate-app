import { getRequest } from "../../../../services/axiosClient";
import { createAsyncThunk } from "@reduxjs/toolkit";

export const getReporteSaldos = createAsyncThunk(
  "reportes/GET_REPORTE_SALDOS",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getRequest("catalogos/I/reportes/saldos", params);
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getReporteSurtidos = createAsyncThunk(
  "reportes/GET_REPORTE_SURTIDOS",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getRequest("catalogos/I/reportes/surtidos", params);
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getReporteSolicitudes = createAsyncThunk(
  "reportes/GET_REPORTE_SOLICITUDES",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getRequest("catalogos/I/reportes/solicitudes", params);
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getReporteDispersiones = createAsyncThunk(
  "reportes/GET_REPORTE_DISPERSIONES",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getRequest("catalogos/I/reportes/dispersiones", params);
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getReportePrecios = createAsyncThunk(
  "reportes/GET_REPORTE_PRECIOS",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getRequest("catalogos/I/reportes/precios", params);
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getCatalogoPeriodos = createAsyncThunk(
  "reportes/GET_CATALOGO_PERIODOS",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getRequest("catalogos/I/periodos", params);
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getCatalogoDesarrollos = createAsyncThunk(
  "reportes/GET_CATALOGO_DESARROLLOS",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getRequest("catalogos/I/desarrollos", params);
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);