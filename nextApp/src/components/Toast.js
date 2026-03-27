import { useEffect } from 'react';

export default function Toast({ setPopup, toastMsg }) {
  useEffect(() => {
    const timer = setTimeout(() => setPopup(''), 3000);
    return () => clearTimeout(timer);
  }, [setPopup]);

  return (
    <div className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/40 backdrop-blur-sm">
      <div className="p-8 m-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl">
        <h1 className="text-base font-semibold text-gray-800 dark:text-gray-100">{toastMsg}</h1>
      </div>
    </div>
  );
}
