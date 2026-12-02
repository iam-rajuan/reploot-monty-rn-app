import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import appReducer from "./slices/appSlice";
import workoutReducer from "./slices/workoutSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    app: appReducer,
    workout: workoutReducer,
  },
  // The dev-only immutability / serializability checks deep-scan the whole
  // state after every action, which makes debug builds noticeably slower.
  // Release builds never run them, so turning them off changes no behaviour.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ immutableCheck: false, serializableCheck: false }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
