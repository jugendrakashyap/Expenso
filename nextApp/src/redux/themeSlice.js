import { createSlice } from '@reduxjs/toolkit';

const initialMode = 
    typeof window !== "undefined"
    ? localStorage.getItem('themeMode') || 'dark'
    : 'dark';

const themeSlice = createSlice({
  name: 'theme',
  initialState: {
    mode: 'dark',
  },
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
      if (typeof window !== "undefined") {
        localStorage.setItem('themeMode', state.mode);
      }
    },
    setTheme: (state, action) => {
      state.mode = action.payload;
      localStorage.setItem('themeMode', action.payload);
    }
  }
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer;
