import {
  getRequest,
  postRequest,
  putRequest,
  deleteRequest,
} from "../../../../services/axiosClient";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const getPreciosCombustible = createAsyncThunk(
  "preciosCombustible/GET_PRECIOS_COMBUSTIBLE",
  async (data, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/combustibles/precios`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const getCatCiudades = createAsyncThunk(
  "preciosCombustible/GET_CAT_CIUDADES",
  async (data, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/ciudades`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const getPrecioCombustible = createAsyncThunk(
  "preciosCombustible/GET_PRECIO_COMBUSTIBLE",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/combustibles/precios/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const postPrecioCombustible = createAsyncThunk(
  "preciosCombustible/POST_PRECIO_COMBUSTIBLE",
  async (data) => {
    try{
    const response = await postRequest("catalogos/I/combustibles/precios", data);
    return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const putPrecioCombustible = createAsyncThunk(
  "preciosCombustible/PUT_PRECIO_COMBUSTIBLE",
  async (data) => {
    try {
    const response = await putRequest(
      `catalogos/I/combustibles/precios/${data.idMaqintCatPreciosCombustible}`,
      data
    );
    return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const deletePrecioCombustible = createAsyncThunk(
  "preciosCombustible/DELETE_PRECIO_COMBUSTIBLE",
  async (id) => {
    try { 
    const response = await deleteRequest(`catalogos/I/combustibles/precios/${id}`);
    return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);

export const getCatTiposCombustible = createAsyncThunk(
  "preciosCombustible/GET_CAT_TIPOS_COMBUSTIBLE",
  async (data, { rejectWithValue }) => {
    try {
      const response = await getRequest(`catalogos/I/combustibles/tipos`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error);
    }
  }
);