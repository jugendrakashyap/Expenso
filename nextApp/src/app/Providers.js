"use client";

import { Provider, useSelector, useDispatch } from "react-redux";
import { store } from "../redux/store";
import { setTheme } from "../redux/themeSlice";
import { useEffect } from "react";
import { SidebarProvider } from "../components/SidebarContext";
import { SessionProvider } from "next-auth/react";

function ThemeWrapper({ children }) {
  const mode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();

  useEffect(() => {
    const saved = localStorage.getItem('themeMode');
    if (saved && saved !== mode) {
      dispatch(setTheme(saved));
    } else if (!saved) {
      dispatch(setTheme('light'));
      localStorage.setItem('themeMode', 'light');
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(mode || 'light');
  }, [mode]);

  return <>{children}</>;
}

export default function Providers({ children }) {
  return (
    <SessionProvider>
      <Provider store={store}>
        <ThemeWrapper>
          <SidebarProvider>{children}</SidebarProvider>
        </ThemeWrapper>
      </Provider>
    </SessionProvider>
  );
}
