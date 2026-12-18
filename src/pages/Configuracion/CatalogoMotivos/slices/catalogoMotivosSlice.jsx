import {
  getRequest,
  postRequest,
  putRequest,
  deleteRequest,
} from "../../../../services/axiosClient";
import { createAsyncThunk } from "@reduxjs/toolkit";

export const getMotivos = createAsyncThunk(
  "catalogoMotivos/GET_MOTIVOS",
  async (data, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `catalogos/I/motivosEstatusFacturacion`,
        data
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getMotivo = createAsyncThunk(
  "catalogoMotivos/GET_MOTIVO",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `catalogos/I/motivosEstatusFacturacion/${id}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const postMotivo = createAsyncThunk(
  "catalogoMotivos/POST_MOTIVO",
  async (data) => {
    const response = await postRequest(
      "catalogos/I/motivosEstatusFacturacion",
      data
    );
    return response.data;
  }
);

export const putMotivo = createAsyncThunk(
  "catalogoMotivos/PUT_MOTIVO",
  async (data) => {
    const response = await putRequest(
      `catalogos/I/motivosEstatusFacturacion/${data.idcatMotivosEstatusFacturacion}`,
      data
    );
    return response.data;
  }
);

export const deleteMotivo = createAsyncThunk(
  "catalogoMotivos/DELETE_MOTIVO",
  async (id) => {
    const response = await deleteRequest(
      `catalogos/I/motivosEstatusFacturacion/${id}`
    );
    return response.data;
  }
);
