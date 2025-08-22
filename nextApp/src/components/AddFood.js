import { useState, useEffect } from 'react'

export default function AddFood({ setPopup }) {
    const [items, setItems] = useState([]);

    const handlePostRequest = async () => {

    }

    const addItem = (e) => {
        e.preventDefault();
        let placeholder = `Item ${items.length + 5}`
        const newItem =
            <input
                key={items.length}
                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                type="text"
                placeholder={placeholder}
            />
        setItems([...items, newItem]);
    }
    return (
        <div className='w-full h-full absolute z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='max-w-3/4 m-5  bg-white border-2 border-gray-400/50 rounded-lg shadow-xl'>
                <div className='flex justify-between items-center'>
                    <h1 className='text-lg m-3 text-blue-800 font-semibold'>Add New Food</h1>
                    <button
                        className='w-10 h-10 border border-gray-400/40 rounded-lg m-3 text-3xl cursor-pointer pb-1'
                        onClick={() => {
                            setPopup("")
                        }}
                    >
                        ×
                    </button>
                </div>
                <form className='flex flex-col border-t-2 border-gray-400/50 rounded-lg px-15 py-10 gap-5' action="">
                    <div className='flex flex-col gap-1'>
                        <label>Food Name</label>
                        <input
                            className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                            type="text"
                            placeholder='Enter breakfast name'
                        />
                    </div>
                    <div className='flex flex-wrap flex-col gap-1'>
                        <label>Ingredients</label>
                        <div className='flex flex-wrap gap-2'>
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type="text"
                                placeholder='Item 1'
                            />
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type="text"
                                placeholder='Item 2'
                            />
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type="text"
                                placeholder='Item 3'
                            />
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type="text"
                                placeholder='Item 4'
                            />
                            {items.map((item) => item)}
                        </div>
                    </div>
                    <div className='flex gap-2 mt-3 justify-between'>
                        <button
                            className="rounded-lg px-4 py-2 bg-blue-500 text-white cursor-pointer"
                            onClick={addItem}
                        >
                            Add Ingredient
                        </button>
                        <button
                            className="rounded-lg px-4 py-2 bg-green-600 text-white cursor-pointer"
                            onClick={handlePostRequest}
                        >
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
