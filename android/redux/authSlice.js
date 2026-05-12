import { createSlice } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

const authSlice = createSlice({
    name: "auth",
    initialState: {
        token: null,
        user: null,   // { name, email, avatar }
        loading: false,
    },
    reducers: {
        setAuth: (state, action) => {
            state.token = action.payload.token;
            state.user = action.payload.user;
        },
        clearAuth: (state) => {
            state.token = null;
            state.user = null;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
    },
});

export const { setAuth, clearAuth, setLoading } = authSlice.actions;

// Thunks for persistence
export const persistAuth = (token, user) => async (dispatch) => {
    await AsyncStorage.setItem("auth_token", token);
    await AsyncStorage.setItem("auth_user", JSON.stringify(user));
    dispatch(setAuth({ token, user }));
};

export const loadAuth = () => async (dispatch) => {
    try {
        const token = await AsyncStorage.getItem("auth_token");
        const userStr = await AsyncStorage.getItem("auth_user");
        if (token && userStr) {
            dispatch(setAuth({ token, user: JSON.parse(userStr) }));
        }
    } catch (_) {}
};

export const logout = () => async (dispatch) => {
    await AsyncStorage.removeItem("auth_token");
    await AsyncStorage.removeItem("auth_user");
    dispatch(clearAuth());
};

export default authSlice.reducer;
