import axios from 'axios';
import { useState, useEffect } from 'react'

export default function AddBreakfast({ setPopup, setToastMsg }) {
    const [breakfastName, setBreakfastName] = useState("");
    const [ingredients, setIngredients] = useState([]);
    const [ingredient, setIngredient] = useState("");
    const [imgUrl, setImgUrl] = useState(`/images/${breakfastName}.jpg`);

    const handlePostRequest = async (e) => {
        e.preventDefault();
        if (!breakfastName) return alert("Please enter breakfast name!")
        await axios.post("http://localhost:4000/add-breakfast", { breakfastName, ingredients, imgUrl })
            .then(res => {
                setPopup("Toast");
                setToastMsg(res.data.message);
            })
            .catch(err => {
                setPopup("Toast");
                setToastMsg(err.message);
            })
        setInterval(() => window.location.reload(), 2000)
    }

    const addIngredient = (e) => {
        e.preventDefault();
        if (!ingredient) {
            return alert("Field should not be empty!");
        }
        setIngredients([...ingredients, ingredient]);
        setIngredient("");
    }
    return (
        <div className='w-full h-full absolute z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='max-w-3/4 m-5  bg-white border-2 border-gray-400/50 rounded-lg shadow-xl'>
                <div className='flex justify-between items-center'>
                    <h1 className='text-lg m-3 text-blue-800 font-semibold'>Add New Breakfast</h1>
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
                        <label>Breakfast Name</label>
                        <input
                            className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                            type="text"
                            placeholder='Enter breakfast name'
                            onChange={(e) => setBreakfastName(e.target.value)}
                        />
                    </div>
                    <div className='flex flex-wrap flex-col gap-1'>
                        <label>Ingredients</label>
                        {ingredients.map((item, index) => <p className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{index + 1}. {item}</p>)}
                        <div className='flex flex-wrap gap-2'>
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type="text"
                                placeholder='Enter ingredient name'
                                onChange={(e) => setIngredient(e.target.value)}
                                value={ingredient}
                            />
                            <button
                                className="rounded-lg px-4 py-2 bg-blue-500 text-white cursor-pointer"
                                onClick={addIngredient}
                            >
                                Add
                            </button>
                        </div>
                    </div>
                    <button
                        className="rounded-lg w-fit px-4 py-2 bg-green-600 text-white cursor-pointer"
                        onClick={handlePostRequest}
                    >
                        Save
                    </button>
                </form>
            </div>
        </div>
    )
}
