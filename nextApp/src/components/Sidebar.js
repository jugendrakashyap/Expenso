'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ExpensoLogo from './ExpensoLogo';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../redux/themeSlice';
import { useSidebar } from './SidebarContext';
import {
  LayoutDashboard,
  Clock,
  BookOpen,
  Wallet,
  Utensils,
  Users,
  Receipt,
  Calendar as CalendarIcon,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Settings,
  Maximize,
  Minimize,
  Moon,
  Sun,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

const menuItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
  { name: 'Timetable', icon: Clock, path: '/dashboard/timetable' },
  { name: 'Study', icon: BookOpen, path: '/dashboard/study' },
  { name: 'My Budget', icon: Wallet, path: '/dashboard/budget' },
  { name: 'My Kitchen', icon: Utensils, path: '/dashboard/kitchen' },
  { name: 'Contacts', icon: Users, path: '/dashboard/contacts' },
  { name: 'Money Split', icon: Receipt, path: '/dashboard/moneySplit' },
  { name: 'Calendar', icon: CalendarIcon, path: '/dashboard/calender' },
  { name: 'Photos', icon: ImageIcon, path: '/dashboard/photos' },
  { name: 'Note', icon: FileText, path: '/dashboard/note' },
  { name: 'File Manager', icon: FolderOpen, path: '/dashboard/files' },
  { name: 'Settings', icon: Settings, path: '/dashboard/settings' },
];

const Sidebar = () => {
  const mode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const { width, collapsed, toggle, onDragStart } = useSidebar();

  useEffect(() => {
    setIsFullScreen(!!document.fullscreenElement);
  }, [isFullScreen]);

  function fullScreenHandle(current) {
    const next = !current;
    setIsFullScreen(next);
    if (next) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }

  const SidebarContent = ({ onLinkClick }) => (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Logo + toggle */}
      <div className="flex items-center justify-between px-4 py-4 shrink-0">
        <Link href="/" className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity">
          <ExpensoLogo size={34} />
          <div className="min-w-0">
            <span className="text-base font-bold tracking-tight truncate block">Expenso</span>
            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>Personal Space</p>
          </div>
        </Link>
        <button
          onClick={toggle}
          className="shrink-0 p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          style={{ color: 'var(--text-muted)' }}
          title="Toggle sidebar"
        >
          <PanelLeftClose size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 overflow-y-auto">
        <ul className="space-y-1 px-2.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  onClick={onLinkClick}
                  title={item.name}
                  className={`flex items-center px-3 py-2.5 text-sm rounded-xl transition-all duration-150 ${
                    isActive
                      ? 'font-semibold shadow-xs'
                      : 'hover:bg-black/5 dark:hover:bg-white/5 opacity-80 hover:opacity-100'
                  }`}
                  style={
                    isActive
                      ? { background: 'var(--text)', color: 'var(--bg)' }
                      : { color: 'var(--text)' }
                  }
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="ml-3 truncate">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Actions */}
      <div className="flex justify-center items-center gap-5 px-4 py-4 shrink-0 border-t" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={() => fullScreenHandle(isFullScreen)}
          title={isFullScreen ? "Exit Full Screen" : "Full Screen"}
          className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-all duration-150 cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
        >
          {isFullScreen ? <Minimize size={18} className="shrink-0" /> : <Maximize size={18} className="shrink-0" />}
        </button>

        <button
          onClick={() => dispatch(toggleTheme())}
          title={mode === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-all duration-150 cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
        >
          {mode === 'dark' ? <Sun size={18} className="shrink-0" /> : <Moon size={18} className="shrink-0" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        className="md:hidden fixed top-4 left-4 z-[60] p-2 rounded-lg"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      >
        <span className="block w-5 h-0.5 bg-current mb-1" />
        <span className="block w-5 h-0.5 bg-current mb-1" />
        <span className="block w-5 h-0.5 bg-current" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 z-[55]" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile drawer */}
      <div
        className={`md:hidden fixed top-0 left-0 h-screen w-64 z-[60] shadow-xl transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ background: 'var(--surface)', borderRight: '1px solid var(--border)' }}
      >
        <button className="absolute top-4 right-4 text-xl p-1" onClick={() => setMobileOpen(false)} aria-label="Close menu" style={{ color: 'var(--text)' }}>✕</button>
        <SidebarContent onLinkClick={() => setMobileOpen(false)} />
      </div>

      {/* Desktop sidebar */}
      <div
        className="hidden md:flex fixed top-0 left-0 h-screen z-50 shadow-xs"
        style={{
          width: collapsed ? 0 : width,
          minWidth: collapsed ? 0 : undefined,
          overflow: 'hidden',
          transition: 'width 0.15s ease',
          background: 'var(--surface)',
          borderRight: collapsed ? 'none' : '1px solid var(--border)',
        }}
      >
        <div style={{ width, minWidth: width }} className="h-full">
          <SidebarContent onLinkClick={() => { }} />
        </div>
      </div>

      {/* Drag handle — desktop only */}
      {!collapsed && (
        <div
          onMouseDown={onDragStart}
          className="hidden md:block fixed top-0 z-50 h-screen w-1 cursor-col-resize hover:bg-neutral-400 transition-colors"
          style={{ left: width, background: 'var(--border)' }}
        />
      )}

      {/* Collapsed toggle button — shows when sidebar is hidden */}
      {collapsed && (
        <button
          onClick={toggle}
          className="hidden md:flex fixed top-4 left-2 z-50 p-2 rounded-lg items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors shadow-xs"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
          title="Show sidebar"
        >
          <PanelLeftOpen size={18} />
        </button>
      )}
    </>
  );
};

export default Sidebar;
