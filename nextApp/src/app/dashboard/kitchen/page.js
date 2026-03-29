'use client';
import { useEffect, useState } from 'react';
import EditFood from '@/components/EditFood';
import AddFood from '@/components/AddFood';
import Toast from '@/components/Toast';
import ViewIngredients from '@/components/ViewIngredients';
import Recipe from '@/components/Recipe';
import PageHeader from '@/components/PageHeader';

const Kitchen = () => {
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [breakfasts, setBreakfasts] = useState([]);
  const [category, setCategory] = useState('');
  const [foodIndex, setFoodIndex] = useState(null);
  const [foods, setFoods] = useState([]);
  const [items, setItems] = useState([]);
  const [AllItems, setAllItems] = useState([]);
  const [availability, setAvailability] = useState({ all: true, available: false, unavailable: false });
  const [itemSearch, setItemSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/foods`)
        .then(async (res) => {
          const data = await res.json();
          setBreakfasts(data.filter(item => item.category === 'Breakfast'));
          setFoods(data.filter(item => item.category === 'Food'));
        })
        .catch(err => console.error(err));

      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/kitchen-items`)
        .then(async (res) => {
          const data = await res.json();
          setAllItems(data);
          setItems(data);
        })
        .catch(err => console.error(err))
        .finally(() => setTimeout(() => setLoading(false), 200));
    };
    fetchData();
  }, []);

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(itemSearch.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
        <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
      </div>
    </div>
  );

  const component = (() => {
    switch (popup) {
      case 'ViewIngredients': return <ViewIngredients setPopup={setPopup} items={items} breakfast={breakfasts[foodIndex]} food={foods[foodIndex]} category={category} />;
      case 'Recipe': return <Recipe setPopup={setPopup} recipe={breakfasts[foodIndex].recipe} />;
      case 'EditFood': return <EditFood setPopup={setPopup} setToastMsg={setToastMsg} category={category} breakfasts={breakfasts} foods={foods} foodIndex={foodIndex} />;
      case 'addFood': return <AddFood setPopup={setPopup} setToastMsg={setToastMsg} category={category} />;
      case 'Toast': return <Toast setPopup={setPopup} toastMsg={toastMsg} />;
      default: return null;
    }
  })();

  const cardCls = "w-full h-fit p-6 border rounded-xl shadow-sm";
  const emptyState = <div className="flex justify-center h-48 items-center rounded-lg text-sm" style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}>No data found</div>;

  const FoodSection = ({ title, list, cat }) => (
    <div className={cardCls} style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <button
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors cursor-pointer"
          onClick={() => { setPopup('addFood'); setCategory(cat); }}
        >
          + Add
        </button>
        {component}
      </div>
      {list.length ? (
        <ul className="border-t pt-2" style={{ borderColor: 'var(--border)' }}>
          {list.map((item, index) => (
            <li key={index} className="flex justify-between items-center px-3 py-2 rounded-lg transition-colors"
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-muted)'}
              onMouseLeave={e => e.currentTarget.style.background = ''}
            >
              <p className="font-medium">{index + 1}. {item.foodName}</p>
              <div className="flex gap-4">
                <button
                  className="text-sm text-purple-500 hover:underline cursor-pointer"
                  onClick={() => { setPopup('ViewIngredients'); setFoodIndex(index); setCategory(cat); }}
                >Ingredients</button>
                {cat === 'Breakfast' && (
                  <button
                    className="text-sm text-orange-500 hover:underline cursor-pointer"
                    onClick={() => { setPopup('Recipe'); setFoodIndex(index); }}
                  >Recipe</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : emptyState}
    </div>
  );

  return (
    <div className="p-6">
      <PageHeader title="My Kitchen" />
      <div className="flex gap-6 mb-6 mt-6">
        <FoodSection title="Breakfast 🍳" list={breakfasts} cat="Breakfast" />
        <FoodSection title="Food 🥞" list={foods} cat="Food" />
      </div>

      {/* Kitchen Items */}
      <div className={cardCls} style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center mb-4 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-lg font-semibold">Kitchen Items</h3>
          <button
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors cursor-pointer"
            onClick={() => { setPopup('addFood'); setCategory('Item'); }}
          >
            + Add Item
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 items-center mb-5 p-3 rounded-lg" style={{ background: 'var(--surface-muted)' }}>
          <input
            type="text"
            placeholder="Search by name"
            className="border rounded-lg px-3 py-2 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--input-bg)' }}
            value={itemSearch}
            onChange={e => setItemSearch(e.target.value)}
          />
          {[
            { label: 'All', key: 'all', action: () => { setAvailability({ all: true, available: false, unavailable: false }); setItems(AllItems); } },
            { label: 'Available', key: 'available', action: () => { setAvailability({ all: false, available: true, unavailable: false }); setItems(AllItems.filter(i => i.availability)); } },
            { label: 'Unavailable', key: 'unavailable', action: () => { setAvailability({ all: false, available: false, unavailable: true }); setItems(AllItems.filter(i => !i.availability)); } },
          ].map(({ label, key, action }) => (
            <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" className="w-4 h-4" checked={availability[key]} onChange={action} />
              {label}
            </label>
          ))}
        </div>

        {filteredItems.length ? (
          <ul className="flex flex-wrap gap-2">
            {filteredItems.map((item, index) => (
              <li
                key={index}
                className={`rounded-lg px-4 py-2 text-sm font-medium ${item.availability ? 'text-green-600' : 'text-red-500'}`}
                style={{ background: 'var(--surface-muted)' }}
              >
                {item.name}
              </li>
            ))}
          </ul>
        ) : emptyState}
      </div>
    </div>
  );
};

export default Kitchen;
