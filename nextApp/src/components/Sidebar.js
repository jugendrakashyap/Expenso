'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ExpensoLogo from './ExpensoLogo';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../redux/themeSlice';
import { translations } from '../locales/translations';
import { useSidebar } from './SidebarContext';
import {
  LayoutDashboard,
  Clock,
  BookOpen,
  Landmark,
  Wallet,
  Users,
  Calendar as CalendarIcon,
  FileText,
  FolderOpen,
  FolderGit2,
  Image as ImageIcon,
  Settings,
  Maximize,
  Minimize,
  Moon,
  Sun,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

const MENU_CONFIG = [
  { key: 'overview', name: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
  { key: 'timetable', name: 'Timetable', icon: Clock, path: '/dashboard/timetable' },
  { key: 'study', name: 'Study', icon: BookOpen, path: '/dashboard/study' },
  { key: 'repos', name: 'Repos', icon: FolderGit2, path: '/dashboard/repos' },
  { key: 'finance', name: 'Finance', icon: Landmark, path: '/dashboard/finance' },
  { key: 'contacts', name: 'Contacts', icon: Users, path: '/dashboard/contacts' },
  { key: 'calendar', name: 'Calendar', icon: CalendarIcon, path: '/dashboard/calender' },
  { key: 'photos', name: 'Photos', icon: ImageIcon, path: '/dashboard/photos' },
  { key: 'note', name: 'Note', icon: FileText, path: '/dashboard/note' },
  { key: 'fileManager', name: 'File Manager', icon: FolderOpen, path: '/dashboard/files' },
  { key: 'settings', name: 'Settings', icon: Settings, path: '/dashboard/settings' },
];

const Sidebar = () => {
  const mode = useSelector((state) => state.theme.mode);
  const currentLang = useSelector((state) => state.language?.language || 'en');
  const t = translations[currentLang] || translations.en;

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
          className="hidden md:flex items-center justify-center p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <PanelLeftClose size={18} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-2 overflow-y-auto">
        <ul className="space-y-1 px-2.5">
          {MENU_CONFIG.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/dashboard'
                ? pathname === '/dashboard'
                : pathname === item.path || pathname.startsWith(`${item.path}/`);
            const label = t[item.key] || item.name;

            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  onClick={onLinkClick}
                  title={label}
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
                  <span className="ml-3 truncate">{label}</span>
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
      {/* Mobile Top bar */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 border-b"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <Link href="/" className="flex items-center gap-2">
          <ExpensoLogo size={28} />
          <span className="text-base font-bold">Expenso</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
          style={{ color: 'var(--text)' }}
        >
          {mobileOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs transition-opacity"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-64 h-full border-r shadow-2xl flex flex-col"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent onLinkClick={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex flex-col shrink-0 h-screen sticky top-0 border-r select-none relative"
        style={{
          width: collapsed ? '60px' : `${width}px`,
          minWidth: collapsed ? '60px' : '180px',
          maxWidth: '380px',
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          transition: collapsed ? 'width 0.2s ease-in-out' : 'none',
        }}
      >
        {collapsed ? (
          <div className="flex flex-col h-full items-center py-4 justify-between">
            <div className="flex flex-col items-center gap-4">
              <button
                onClick={toggle}
                className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                title="Expand Sidebar"
              >
                <PanelLeftOpen size={20} />
              </button>
              <ExpensoLogo size={28} />
            </div>

            <nav className="flex-1 py-4">
              <ul className="space-y-2 flex flex-col items-center">
                {MENU_CONFIG.map((item) => {
                  const Icon = item.icon;
                  const isActive =
              item.path === '/dashboard'
                ? pathname === '/dashboard'
                : pathname === item.path || pathname.startsWith(`${item.path}/`);
                  const label = t[item.key] || item.name;
                  return (
                    <li key={item.path}>
                      <Link
                        href={item.path}
                        title={label}
                        className={`p-2.5 rounded-xl flex items-center justify-center transition-all ${
                          isActive
                            ? 'font-bold shadow-xs'
                            : 'hover:bg-black/5 dark:hover:bg-white/5 opacity-75 hover:opacity-100'
                        }`}
                        style={
                          isActive
                            ? { background: 'var(--text)', color: 'var(--bg)' }
                            : { color: 'var(--text)' }
                        }
                      >
                        <Icon size={18} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Bottom Actions (Vertical in collapsed mode) */}
            <div className="flex flex-col items-center gap-2 pt-3 border-t w-full" style={{ borderColor: 'var(--border)' }}>
              <button
                onClick={() => fullScreenHandle(isFullScreen)}
                title={isFullScreen ? "Exit Full Screen" : "Full Screen"}
                className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                {isFullScreen ? <Minimize size={18} className="shrink-0" /> : <Maximize size={18} className="shrink-0" />}
              </button>

              <button
                onClick={() => dispatch(toggleTheme())}
                className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
                title={mode === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {mode === 'dark' ? <Sun size={18} className="shrink-0" /> : <Moon size={18} className="shrink-0" />}
              </button>
            </div>
          </div>
        ) : (
          <>
            <SidebarContent />
            {/* Drag handle */}
            <div
              onMouseDown={onDragStart}
              className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-blue-500/40 active:bg-blue-500 transition-colors z-30"
              title="Drag to resize sidebar"
            />
          </>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
