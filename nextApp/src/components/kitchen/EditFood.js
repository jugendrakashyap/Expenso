import axios from 'axios';
import Image from 'next/image';
import { useState } from 'react';

export default function EditFood({ setPopup, setToastMsg, category, breakfasts, foods, foodIndex, getHeaders }) {
  const object = category === 'Breakfast' ? breakfasts : foods;
  const [id] = useState(object[foodIndex]._id);
  const [foodName, setFoodName] = useState(object[foodIndex].foodName);
  const [ingredients, setIngredients] = useState(object[foodIndex].ingredients);
  const [ingredient, setIngredient] = useState('');

  const handlePostRequest = async (e) => {
    e.preventDefault();
    if (!foodName) return alert('Please enter food name!');
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/update-food`, {
        id, category, foodName, ingredients, imgUrl: `/images/${foodName}.jpg`,
      }, { headers: getHeaders ? getHeaders() : {} });
      setToastMsg(res.data.message);
    } catch (err) {
      setToastMsg(err.message);
    }
    setPopup('Toast');
    setTimeout(() => window.location.reload(), 2000);
  };

  const addIngredient = (e) => {
    e.preventDefault();
    if (!ingredient) return alert('Field should not be empty!');
    setIngredients([...ingredients, ingredient]);
    setIngredient('');
  };

  const removeIngredient = (i) => setIngredients(ingredients.filter((_, idx) => idx !== i));

  const inputCls = "border rounded-lg px-3 py-2 text-sm outline-none w-60";
  const inputStyle = { borderColor: 'var(--border)', background: 'var(--input-bg)', color: 'var(--text)' };

  return (
    <div className="w-full h-full absolute z-50 top-0 left-0 flex justify-center items-center bg-black/40">
      <div className="max-w-3/4 m-5 max-h-screen border-2 rounded-xl shadow-xl overflow-y-auto" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <h1 className="text-lg font-semibold text-blue-600">Update {category}</h1>
          <button
            className="w-9 h-9 border rounded-lg text-2xl cursor-pointer flex items-center justify-center hover:opacity-70"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setPopup('')}
          >×</button>
        </div>
        <form className="flex flex-col px-10 py-6 gap-5">
          <div className="flex justify-between gap-5 items-start">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">{category} Name</label>
              <input className={inputCls} style={inputStyle} type="text" value={foodName} onChange={e => setFoodName(e.target.value)} />
            </div>
            <Image className="rounded-lg" src={object[foodIndex].imgUrl} width={90} height={90} alt="food" />
          </div>

          <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            <label className="text-sm font-medium">Ingredients</label>
            <div className="flex flex-wrap flex-col max-h-80 gap-2 mt-3">
              {ingredients.map((item, index) => (
                <div key={index} className="flex gap-1 items-center">
                  <p className="px-3 py-2 rounded-lg text-sm flex-1" style={{ background: 'var(--surface-muted)' }}>{index + 1}. {item}</p>
                  <button type="button" className="px-3 py-1.5 rounded-lg text-red-500 hover:opacity-70 cursor-pointer text-lg" onClick={() => removeIngredient(index)}>×</button>
                </div>
              ))}
              <div className="flex gap-2 items-center">
                <span className="text-sm">{ingredients.length + 1}.</span>
                <input className={inputCls} style={inputStyle} type="text" placeholder="Ingredient name" value={ingredient} onChange={e => setIngredient(e.target.value)} />
                <button
                  type="button"
                  className="px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all hover:opacity-90 shadow-xs"
                  style={{ background: 'var(--text)', color: 'var(--bg)' }}
                  onClick={addIngredient}
                >Add</button>
              </div>
            </div>
          </div>

          <div className="border-t pt-4 flex justify-end" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              className="px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all hover:opacity-90 shadow-xs"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
              onClick={handlePostRequest}
            >
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
