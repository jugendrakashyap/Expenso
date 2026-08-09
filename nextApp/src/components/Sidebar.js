'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ExpensoLogo from './ExpensoLogo';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../redux/themeSlice';
import { useSidebar } from './SidebarContext';
import { Maximize, Minimize, Moon, Sun } from 'lucide-react';

const menuItems = [
  { name: 'Dashboard', icon: '📊', path: '/dashboard' },
  { name: 'Timetable', icon: '⏱️', path: '/dashboard/timetable' },
  { name: 'Study', icon: '🖥', path: '/dashboard/study' },
  { name: 'My Budget', icon: '💰', path: '/dashboard/budget' },
  { name: 'My Kitchen', icon: '👨‍🍳', path: '/dashboard/kitchen' },
  { name: 'Contacts', icon: '👤', path: '/dashboard/contacts' },
  { name: 'Money Split', icon: '💱', path: '/dashboard/moneySplit' },
  { name: 'Calendar', icon: '📆', path: '/dashboard/calender' },
  { name: 'Note', icon: '📝', path: '/dashboard/note' },
  { name: 'File Manager', icon: '📂', path: '/dashboard/files' },
  { name: 'Settings', icon: '⚙️', path: '/dashboard/settings' },
];

const Sidebar = () => {
  const mode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const { width, collapsed, toggle, onDragStart } = useSidebar();

  useEffect(() => {
    setIsFullScreen(!!document.fullscreenElement)
  }, [isFullScreen])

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
          <ExpensoLogo size={36} />
          <div className="min-w-0">
            <span className="text-base font-bold tracking-tight truncate block">Expenso</span>
            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>Personal Space</p>
          </div>
        </Link>
        <button
          onClick={toggle}
          className="shrink-0 p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          style={{ color: 'var(--text-muted)' }}
          title="Toggle sidebar"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 overflow-y-auto">
        <ul className="space-y-0.5 px-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                href={item.path}
                onClick={onLinkClick}
                title={item.name}
                className={`flex items-center px-3 py-2.5 text-sm rounded-xl transition-all duration-200 ${pathname === item.path
                  ? 'bg-black/10 dark:bg-white/10 font-semibold border-l-4'
                  : 'hover:bg-black/10 dark:hover:bg-white/10'
                  }`}
              >
                <span className="text-lg shrink-0">{item.icon}</span>
                <span className="ml-3 truncate">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Actions */}
      <div className="flex justify-center items-center gap-6 px-4 py-4 shrink-0">
        <button
          onClick={() => fullScreenHandle(isFullScreen)}
          title={isFullScreen ? "Exit Full Screen" : "Full Screen"}
          className="p-2.5 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 transition-all duration-200"
        >
          {isFullScreen ? <Minimize size={22} className="shrink-0" /> : <Maximize size={22} className="shrink-0" />}
        </button>

        <button
          onClick={() => dispatch(toggleTheme())}
          title={mode === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="p-2.5 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 transition-all duration-200"
        >
          {mode === 'dark' ? <Sun size={22} className="shrink-0" /> : <Moon size={22} className="shrink-0" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        className="md:hidden fixed top-4 left-4 z-[60] p-2 rounded-lg"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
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
        <button className="absolute top-4 right-4 text-xl" onClick={() => setMobileOpen(false)} aria-label="Close menu">✕</button>
        <SidebarContent onLinkClick={() => setMobileOpen(false)} />
      </div>

      {/* Desktop sidebar */}
      <div
        className="hidden md:flex fixed top-0 left-0 h-screen z-50 shadow-xl"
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
          className="hidden md:block fixed top-0 z-50 h-screen w-1 cursor-col-resize hover:bg-blue-500 transition-colors"
          style={{ left: width, background: 'var(--border)' }}
        />
      )}

      {/* Collapsed toggle button — shows when sidebar is hidden */}
      {collapsed && (
        <button
          onClick={toggle}
          className="hidden md:flex fixed top-4 left-2 z-50 p-2 rounded-lg items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
          title="Show sidebar"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      )}
    </>
  );
};

export default Sidebar;
