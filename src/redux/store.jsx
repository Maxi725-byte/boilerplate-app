import { configureStore } from "@reduxjs/toolkit";
import sessionReducer from "@src/slices/sessionSlice";

export const store = configureStore({
  reducer: {
    session: sessionReducer,
  },
});
