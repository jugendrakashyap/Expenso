'use client';
import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';

const SidebarContext = createContext(null);

const MIN_WIDTH = 160;
const COLLAPSE_THRESHOLD = 120;
const DEFAULT_WIDTH = 256;

export function SidebarProvider({ children }) {
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [collapsed, setCollapsed] = useState(false);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(0);

  const onDragStart = useCallback((e) => {
    isDragging.current = true;
    startX.current = e.clientX;
    startWidth.current = width;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [width]);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!isDragging.current) return;
      const next = startWidth.current + (e.clientX - startX.current);
      if (next < COLLAPSE_THRESHOLD) {
        setCollapsed(true);
      } else {
        setCollapsed(false);
        setWidth(Math.min(480, Math.max(MIN_WIDTH, next)));
      }
    };
    const onMouseUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const toggle = useCallback(() => {
    setCollapsed(v => !v);
  }, []);

  return (
    <SidebarContext.Provider value={{ width, collapsed, toggle, onDragStart }}>
      {children}
    </SidebarContext.Provider>
  );
}

export const useSidebar = () => useContext(SidebarContext);
