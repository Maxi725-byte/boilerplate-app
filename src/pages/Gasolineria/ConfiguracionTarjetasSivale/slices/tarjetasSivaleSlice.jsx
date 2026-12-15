import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  deleteRequest,
  getRequest,
  postRequest,
  putRequest,
} from "@src/services/axiosClient";

// Obtener tarjetas SiVale
export const getTarjetasSivale = createAsyncThunk(
  "tarjetasSivale/GET_TARJETAS_SIVALE",
  async (parametrosConsulta = {}, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `catalogos/I/tarjetas-sivale`,
        parametrosConsulta,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  },
);

// Registrar tarjeta SiVale
export const postTarjetaSivale = createAsyncThunk(
  "tarjetasSivale/POST_TARJETA_SIVALE",
  async (datosTarjeta, { rejectWithValue }) => {
    try {
      const response = await postRequest(
        `catalogos/I/tarjetas-sivale`,
        datosTarjeta,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  },
);

// Actualizar tarjeta SiVale
export const putTarjetaSivale = createAsyncThunk(
  "tarjetasSivale/PUT_TARJETA_SIVALE",
  async ({ idMaqintTarjeta, datosTarjeta }, { rejectWithValue }) => {
    try {
      const response = await putRequest(
        `catalogos/I/tarjetas-sivale/${idMaqintTarjeta}`,
        datosTarjeta,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  },
);

// Eliminar tarjeta SiVale
export const deleteTarjetaSivale = createAsyncThunk(
  "tarjetasSivale/DELETE_TARJETA_SIVALE",
  async (idMaqintTarjeta, { rejectWithValue }) => {
    try {
      const response = await deleteRequest(
        `catalogos/I/tarjetas-sivale/${idMaqintTarjeta}`,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  },
);