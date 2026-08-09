import axios from 'axios';
import { useState } from 'react';

export default function AddFood({ setPopup, setToastMsg, category, getHeaders, onSuccess }) {
  const [foodName, setFoodName] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [ingredient, setIngredient] = useState('');

  const handlePostRequest = async (e) => {
    e.preventDefault();
    if (!foodName) return alert('Please enter food name!');
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/add-food`, {
        category, foodName, ingredients, imgUrl: `/images/${foodName}.jpg`, recipe: [],
      }, { headers: getHeaders() });
      setToastMsg(res.data.message);
    } catch (err) {
      setToastMsg(err.message);
    }
    setPopup('Toast');
    if (onSuccess) onSuccess();
  };

  const addIngredient = (e) => {
    e.preventDefault();
    if (!ingredient) return alert('Field should not be empty!');
    setIngredients([...ingredients, ingredient]);
    setIngredient('');
  };

  const removeIngredient = (i) => setIngredients(ingredients.filter((_, idx) => idx !== i));

  const isItem = category === 'Item';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl border overflow-hidden"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {/* Header */}
        <div
          className="flex justify-between items-center px-6 py-4 border-b"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
        >
          <div>
            <h1 className="text-base font-bold">Add {category}</h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Fill in the details below
            </p>
          </div>
          <button
            onClick={() => setPopup('')}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xl transition-colors cursor-pointer hover:opacity-60"
            style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >×</button>
        </div>

        {/* Body */}
        <form className="px-6 py-5 flex flex-col gap-5">

          {/* Name field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              {category} Name
            </label>
            <input
              type="text"
              placeholder={`Enter ${category.toLowerCase()} name`}
              onChange={e => setFoodName(e.target.value)}
              className="w-full rounded-lg px-3 py-2.5 text-sm border outline-none focus:ring-2 focus:ring-blue-500 transition"
              style={{ borderColor: 'var(--border)', background: 'var(--input-bg)', color: 'var(--text)' }}
            />
          </div>

          {/* Ingredients — hidden for Item category */}
          {!isItem && (
            <div className="flex flex-col gap-2 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                Ingredients
              </label>

              {/* Added list */}
              {ingredients.length > 0 && (
                <ul className="flex flex-col gap-1 max-h-40 overflow-y-auto pr-1">
                  {ingredients.map((item, index) => (
                    <li key={index} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm" style={{ background: 'var(--surface-muted)' }}>
                      <span>{index + 1}. {item}</span>
                      <button
                        type="button"
                        onClick={() => removeIngredient(index)}
                        className="text-base leading-none cursor-pointer hover:opacity-60 transition-opacity"
                        style={{ color: 'var(--text-muted)' }}
                      >×</button>
                    </li>
                  ))}
                </ul>
              )}

              {/* Add ingredient row */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ingredient name"
                  value={ingredient}
                  onChange={e => setIngredient(e.target.value)}
                  className="flex-1 rounded-lg px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-blue-500 transition"
                  style={{ borderColor: 'var(--border)', background: 'var(--input-bg)', color: 'var(--text)' }}
                />
                <button
                  type="button"
                  onClick={addIngredient}
                  className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all hover:opacity-90 shadow-xs"
                  style={{ background: 'var(--text)', color: 'var(--bg)' }}
                >+ Add</button>
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="flex justify-end gap-2 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={() => setPopup('')}
              className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
              style={{ background: 'var(--surface-muted)', color: 'var(--text)', border: '1px solid var(--border)' }}
            >Cancel</button>
            <button
              type="button"
              onClick={handlePostRequest}
              className="px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all hover:opacity-90 shadow-xs"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
