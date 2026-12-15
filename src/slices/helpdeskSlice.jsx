import { postFormData } from "@services/helpdeskClient";
import { createAsyncThunk } from "@reduxjs/toolkit";

export const postNuevoTicket = createAsyncThunk(
  "helpdesk/NUEVO_TICKET",
  async (data, { rejectWithValue }) => {
    try {
      const response = await postFormData("help-desk/tickets/nuevo", data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
