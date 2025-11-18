"use client";

import { Provider, useSelector } from "react-redux";
import { store } from "../redux/store";
import { useEffect } from "react";

function ThemeWrapper({ children }) {
  const mode = useSelector((state) => state.theme.mode);

  useEffect(() => {
    document.body.classList.remove("light", "dark");
    document.body.classList.add(mode);
  }, [mode]);

  return <>{children}</>;
}

export default function Providers({ children }) {
  return (
    <Provider store={store}>
      <ThemeWrapper>{children}</ThemeWrapper>
    </Provider>
  );
}
