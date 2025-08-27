import axios from 'axios';
import { useState, useEffect } from 'react'

export default function AddFood({ setPopup, setToastMsg, category }) {
    const [foodName, setFoodName] = useState("");
    const [ingredients, setIngredients] = useState([]);
    const [ingredient, setIngredient] = useState("");
    const [imgUrl, setImgUrl] = useState(`/images/${foodName}.jpg`);
    const [recipe, setRecipe] = useState([])

    const handlePostRequest = async (e) => {
        e.preventDefault();
        if (!foodName) return alert("Please enter food name!")
        await axios.post("https://expenso-zvdm.onrender.com/add-food", {category, foodName, ingredients, imgUrl, recipe })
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

    const removeIngredient = (ingredientIndex) => {
        setIngredients(() => ingredients.filter((_, i) => i !== ingredientIndex));
    };
    return (
        <div className='w-full h-full absolute z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='max-w-3/4 m-5 max-h-screen  bg-white border-2 border-gray-400/50 rounded-lg shadow-xl'>
                <div className='flex justify-between items-center'>
                    <h1 className='text-lg m-3 text-blue-800 font-semibold'>Add New {category}</h1>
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
                        <label>{category} Name</label>
                        <input
                            className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                            type="text"
                            placeholder={`Enter ${category} name`}
                            onChange={(e) => setFoodName(e.target.value)}
                        />
                    </div>
                    <label className='border-t-2 border-gray-400/50 pt-4 font-medium'>Ingredients</label>
                    <div className='flex flex-wrap flex-col max-h-96 gap-4'>
                        {ingredients.map((item, index) =>
                            <div className='flex gap-1 items-center justify-between min-w-16' key={index}>
                                <p className='bg-gray-200/60 px-3 py-2 w-full rounded-lg'>{index + 1}. {item}</p>
                                <div className='text-xl px-3 py-1.5 rounded-lg hover:bg-gray-200 cursor-pointer' onClick={() => removeIngredient(index)}>×</div>
                            </div>
                        )}
                        <div className='flex flex-wrap gap-2'>
                            <input
                                className="border border-gray-400 max-w-46 rounded-lg px-4 py-2 w-60"
                                type="text"
                                placeholder='Ingredient name'
                                onChange={(e) => setIngredient(e.target.value)}
                                value={ingredient}
                            />
                            <button
                                className="rounded-lg px-3 py-2 bg-blue-500 text-white cursor-pointer"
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
