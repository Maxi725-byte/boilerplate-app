import { postRequest, getRequest } from "@services/sessionClient";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import Cookies from "js-cookie";

const NAME_TOKEN = import.meta.env.VITE_CONTABILIDAD_APP_NAME_TOKEN;
const TOKEN = Cookies.get(NAME_TOKEN);

const INITIAL_STATE = {
  usuario: {},
  menus: [],
  token: TOKEN ? TOKEN : "",
  isAuth: !!TOKEN,
  isLoading: true,
  onSuccess: false,
};

export const login = createAsyncThunk(
  "session/login",
  async (user, { rejectWithValue }) => {
    try {
      const response = await postRequest("autenticacion/password", user);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const signinGoogle = createAsyncThunk(
  "session/signinGoogle",
  async (data, { rejectWithValue }) => {
    try {
      const response = await getRequest("autenticacion/google/auth-url", data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const signinGoogleCallback = createAsyncThunk(
  "session/signinGoogleCallback",
  async (data, { rejectWithValue }) => {
    try {
      const response = await getRequest("autenticacion/google/oauth2", data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getMenus = createAsyncThunk(
  "session/getMenus",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getRequest("informacion/sobre-mi", {
        idModulo: import.meta.env.VITE_CONTABILIDAD_APP_ID_MODULO,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const unregisterServiceWorker = createAsyncThunk(
  "session/unregisterServiceWorker",
  async (_, { rejectWithValue }) => {
    try {
      const registrations =
        (await navigator.serviceWorker.getRegistrations()) || [];
      registrations.forEach((registration) => {
        registration.unregister();
        console.log("Service Worker eliminado:", registration);
      });
    } catch (error) {
      // console.error("Error al eliminar el Service Worker:", error);
      return rejectWithValue(error);
    }
  }
);

export const sessionSlice = createSlice({
  name: "session",
  initialState: INITIAL_STATE,
  reducers: {
    logout: (state) => {
      Cookies.remove(NAME_TOKEN);
      localStorage.clear();
      state = INITIAL_STATE;
      window.location.href = "/";
    },
    handleOnSuccess: (state) => {
      state.onSuccess = true;
    },
    handleOnFailure: (state) => {
      state.onSuccess = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (_, action) => {
        const { data } = action.payload;
        const { token } = data;

        Cookies.set(NAME_TOKEN, token, {
          expires: 1,
        });
      })
      .addCase(signinGoogleCallback.fulfilled, (_, action) => {
        const { data } = action.payload;
        const { token } = data;

        Cookies.set(NAME_TOKEN, token, {
          expires: 1,
        });
      })
      .addCase(getMenus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getMenus.fulfilled, (state, action) => {
        const { data } = action.payload;
        const { user, menus } = data;

        state.usuario = user;
        state.menus = menus;
        state.isLoading = false;
      })
      .addCase(getMenus.rejected, (state) => {
        state.isLoading = false;
      });
  },
});

export const { logout, handleOnSuccess, handleOnFailure } =
  sessionSlice.actions;

export default sessionSlice.reducer;
