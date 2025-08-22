import React from 'react'

export default function Toast({ setPopup, toastMsg }) {
    setInterval(() => setPopup(""), 3000);
    return (
        <div className='w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='p-10 m-5 bg-white border-2 border-gray-400/50 rounded-lg shadow-xl flex flex-col gap-10'>
                <h1 className='text-lg m-3 text-red-500 font-semibold'>{toastMsg}</h1>
            </div>
        </div>
    )
}
