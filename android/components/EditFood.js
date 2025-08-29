import axios from 'axios';
import Image from 'next/image';
import { useState, useEffect } from 'react'

export default function EditFood({ setPopup, setToastMsg, category, breakfasts, foods, foodIndex }) {
    let object;
    if(category === "Breakfast") {
        object = breakfasts;
    } else if (category === "Food") {
        object = foods;
    }
    const [id, setId] = useState(object[foodIndex]._id)
    const [foodName, setFoodName] = useState(object[foodIndex].foodName);
    const [ingredients, setIngredients] = useState(object[foodIndex].ingredients);
    const [ingredient, setIngredient] = useState("");
    const [imgUrl, setImgUrl] = useState(`/images/${foodName}.jpg`);
    const [recipe, setRecipe] = useState({
        video: "",
        steps: []
    })

    const handlePostRequest = async (e) => {
        e.preventDefault();
        if (!foodName) return alert("Please enter breakfast name!")
        await axios.post("https://expenso-zvdm.onrender.com/update-food", { id, category, foodName, ingredients, imgUrl, recipe })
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
                    <h1 className='text-lg m-3 text-blue-800 font-semibold'>Update {category}</h1>
                    <button
                        className='w-10 h-10 border border-gray-400/40 rounded-lg m-3 text-3xl cursor-pointer pb-1'
                        onClick={() => {
                            setPopup("")
                        }}
                    >
                        ×
                    </button>
                </div>
                <form className='flex flex-col border-t-2 border-gray-400/50 rounded-lg px-15 py-6 gap-5' action="">
                    <div className='flex justify-between gap-5'>
                        <div className='flex flex-col gap-1'>
                            <label>{category} Name</label>
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type="text"
                                placeholder='Enter breakfast name'
                                onChange={(e) => setFoodName(e.target.value)}
                                value={foodName}
                            />
                        </div>
                        <Image className='rounded-lg' src={object[foodIndex].imgUrl} width={100} height={100} alt="img" />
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
                            <div className='flex items-center gap-1'>
                                <p>{ingredients.length + 1}.</p>
                                <input
                                    className="border border-gray-400 max-w-46 rounded-lg px-3 py-2 w-60"
                                    type="text"
                                    placeholder='Enter ingredient name'
                                    onChange={(e) => setIngredient(e.target.value)}
                                    value={ingredient}
                                />
                            </div>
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
                        Update
                    </button>
                </form>
            </div>
        </div>
    )
}
