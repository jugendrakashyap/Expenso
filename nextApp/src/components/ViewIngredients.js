import Image from "next/image"
import { useEffect, useState } from "react"

export default function ViewIngredients({ setPopup, breakfasts, foods, category, item, ingredientsIndex, ingredientsOf }) {
    let object;
    if(category === "Breakfast") {
        object = breakfasts;
    } else if (category === "Food") {
        object = foods;
    }
    return (
        <div className='w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='min-w-1/2 m-5 max-h-3/4  bg-white border-2 border-gray-400/50 rounded-lg shadow-xl'>
                <div className='flex justify-between items-center'>
                    <h1 className='text-lg m-3 text-blue-800 font-semibold'>Ingredients</h1>
                    <button
                        className='w-10 h-10 border border-gray-400/40 rounded-lg m-3 text-3xl cursor-pointer pb-1'
                        onClick={() => {
                            setPopup("")
                        }}
                    >
                        ×
                    </button>
                </div>
                <div className='flex flex-col border-t-2 border-gray-400/50 rounded-lg px-15 py-5 gap-5'>
                    <div className="flex justify-between">
                        <div className="flex items-center gap-10">
                            <Image className="rounded-xl" src={object[ingredientsIndex].imgUrl} width={200} height={200} alt="img" />
                            <h2 className="text-orange-600 font-medium text-xl">{object[ingredientsIndex].breakfastName}</h2>
                        </div>
                        <button className="bg-green-600 h-fit cursor-pointer text-white px-3 py-1 rounded" onClick={() => setPopup("EditFood")}>Edit</button>
                    </div>
                    <div className='flex flex-wrap flex-col border-t-2 border-gray-400/50 pt-6 max-h-65 gap-2'>
                        {(object[ingredientsIndex].ingredients).map((item, index) =>
                            <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{index + 1}. {item}</h1>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}