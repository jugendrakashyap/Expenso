import axios from 'axios';
import Image from 'next/image';
import { useState, useEffect } from 'react'

export default function Recipe({ setPopup, recipe }) {
    return (
        <div className='w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='w-3/4 h-3/4 m-5  bg-white border-2 border-gray-400/50 rounded-lg shadow-xl'>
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
                <div className='flex h-full pb-24 border-t-2 border-gray-400/50 rounded-lg p-6 gap-5'>
                    <iframe
                        className='rounded-lg'
                        width="50%"
                        height="315"
                        src={recipe.video}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                    >
                    </iframe>
                    <div className='w-1/2 overflow-y-scroll border border-gray-200 shadow-xl p-5 rounded-lg'>
                        <h3 className="text-lg font-medium mb-3">Steps</h3>
                        <ul className='flex flex-col gap-2'>
                            {(recipe.steps).map((step, index) => (
                                <li className='bg-gray-200 rounded px-5 py-3 font-medium text-gray-900' key={index}>{index + 1}. {step}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}
