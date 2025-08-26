import axios from 'axios';
import Image from 'next/image';
import { useState, useEffect } from 'react'

export default function Recipe({ setPopup }) {
    return (
        <div className='w-full h-full absolute z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='w-3/4 h-3/4 m-5 max-h-screen  bg-white border-2 border-gray-400/50 rounded-lg shadow-xl'>
                <div className='flex justify-between items-center'>
                    <h1 className='text-lg m-3 text-blue-800 font-semibold'>Recipe</h1>
                    <button
                        className='w-10 h-10 border border-gray-400/40 rounded-lg m-3 text-3xl cursor-pointer pb-1'
                        onClick={() => {
                            setPopup("")
                        }}
                    >
                        ×
                    </button>
                </div>
                <div className='flex border-t-2 border-gray-400/50 rounded-lg p-6 gap-5'>
                    <iframe
                        className='rounded-lg'
                        width="50%"
                        height="315"
                        src="https://www.youtube.com/embed/UXaOuBoatUA?si=7OaLJ-_BH45vmehJ"
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                    >
                    </iframe>
                    <div className='w-1/2 h-60 bg-gray-100'>recipe</div>
                </div>
            </div>
        </div>
    )
}
