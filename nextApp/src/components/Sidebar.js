'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

const Sidebar = () => {
  const pathname = usePathname();

  const menuItems = [
    { name: 'Dashboard', icon: '📊', path: '/dashboard' },
    { name: "Study", icon: '🖥', path: '/study' },
    { name: 'My Budget', icon: '💰', path: '/budget' },
    { name: 'My Kitchen', icon: '👨‍🍳', path: '/kitchen' },
    { name: 'Contacts', icon: '👤', path: '/contacts' },
    { name: 'Calender', icon: '📆', path: '/calender' },
    { name: 'Note', icon: '📝', path: '/note' },
    { name: 'Settings', icon: '⚙️', path: '/settings' },
  ];

  return (
    <div className="fixed top-0 left-0 h-screen bg-white shadow-xl w-64 z-50">
      {/* App Logo */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center shadow-xl px-2 py-2 rounded-lg border border-gray-100">
          <Image className='border border-gray-300/50 rounded-xl shadow-lg' src={"/icon/logo.png"} width={50} height={50} alt="logo" priority />
          <span className="ml-3 text-xl font-bold text-green-700">Expenso</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-2">
        <ul className="space-y-0.5 px-3">
          {menuItems.map((item, index) => (
            <div key={item.name}>
              <li>
                <Link
                  href={item.path}
                  className={`flex items-center px-3 py-3 text-sm rounded-xl transition-all duration-200 ${
                    pathname === item.path
                      ? 'bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <span className="text-lg mr-3">{item.icon}</span>
                  <span className="font-medium">{item.name}</span>
                </Link>
              </li>
              {index < menuItems.length - 1 && (
                <div className="mx-3 my-2 border-b border-gray-100"></div>
              )}
            </div>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;