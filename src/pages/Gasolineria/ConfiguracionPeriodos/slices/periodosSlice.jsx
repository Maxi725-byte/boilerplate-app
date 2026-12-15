import { createAsyncThunk } from "@reduxjs/toolkit";
import { deleteRequest, getRequest, postRequest, putRequest } from "@src/services/axiosClient";

// Obtener período activo
export const getPeriodoActivo = createAsyncThunk(
  "periodos/GET_PERIODO_ACTIVO",
  async (data, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/periodos/activo`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Obtener períodos
export const getPeriodos = createAsyncThunk(
  "periodos/GET_PERIODOS",
  async (data, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/periodos`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Registrar período
export const postPeriodo = createAsyncThunk(
  "periodos/POST_PERIODO",
  async (data, { rejectWithValue }) => {
    try {
      const response = await postRequest(`catalogos/I/periodos`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Actualizar período
export const putPeriodo = createAsyncThunk(
  "periodos/PUT_PERIODO",
  async ({ idMaqintPeriodo, datosPeriodo }, { rejectWithValue }) => {
    try {
      const response = await putRequest(
        `catalogos/I/periodos/${idMaqintPeriodo}`,
        datosPeriodo
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Cerrar período
export const putCerrarPeriodo = createAsyncThunk(
  "periodos/PUT_CERRAR_PERIODO",
  async (idMaqintPeriodo, { rejectWithValue }) => {
    try {
      const response = await putRequest(
        `catalogos/I/periodos/cerrar/${idMaqintPeriodo}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

// Eliminar período
export const deletePeriodo = createAsyncThunk(
  "periodos/DELETE_PERIODO",
  async (idMaqintPeriodo, { rejectWithValue }) => {
    try {
      const response = await deleteRequest(
        `catalogos/I/periodos/${idMaqintPeriodo}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);