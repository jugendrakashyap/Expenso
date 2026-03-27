'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ExpensoLogo from './ExpensoLogo';

import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../redux/themeSlice';

const Sidebar = () => {
  const mode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();
  const pathname = usePathname();

  const menuItems = [
    { name: 'Dashboard', icon: '📊', path: '/dashboard' },
    { name: "Study", icon: '🖥', path: '/dashboard/study' },
    { name: 'My Budget', icon: '💰', path: '/dashboard/budget' },
    { name: 'My Kitchen', icon: '👨‍🍳', path: '/dashboard/kitchen' },
    { name: 'Contacts', icon: '👤', path: '/dashboard/contacts' },
    { name: 'Calendar', icon: '📆', path: '/dashboard/calender' },
    { name: 'Note', icon: '📝', path: '/dashboard/note' },
    { name: 'Settings', icon: '⚙️', path: '/dashboard/settings' },
  ];

  return (
    <div className="fixed top-0 left-0 h-screen shadow-xl w-64 z-50" style={{ background: 'var(--surface)', borderRight: '1px solid var(--border)' }}>
      {/* App Logo */}
      <div className="flex items-center gap-3 px-4 py-4">
        <ExpensoLogo size={42} />
        <div>
          <span className="text-lg font-bold tracking-tight">Expenso</span>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Personal Space</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-2 mt-5">
        <ul className="space-y-0.5 px-3">
          {menuItems.map((item, index) => (
            <li key={item.path}>
              <Link
                href={item.path}
                className={`flex items-center px-3 py-3 text-sm rounded-xl transition-all duration-200 ${pathname === item.path
                  ? 'bg-black/10 dark:bg-white/10 font-semibold border-l-4'
                  : 'hover:bg-black/10 dark:hover:bg-white/10'
                  }`}
              >
                <span className="text-lg mr-3">{item.icon}</span>
                <span className="">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Theme Toggle */}
      <div className='flex justify-between items-center p-5'>
        <p>Dark Mode</p>
        <div className='flex items-center gap-3'>
          <p>{mode === 'dark' ? 'On' : 'Off'}</p>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={mode === 'dark'} onChange={() => dispatch(toggleTheme())} />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;