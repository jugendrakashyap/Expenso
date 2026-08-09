'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import PageHeader from '@/components/PageHeader';
import { KitchenSkeleton } from '@/components/Skeleton';
import { Plus, CheckCircle2, XCircle, Search, BookOpen, Sparkles } from 'lucide-react';

const EditFood = dynamic(() => import('@/components/kitchen/EditFood'));
const AddFood = dynamic(() => import('@/components/kitchen/AddFood'));
const Toast = dynamic(() => import('@/components/Toast'));
const ViewIngredients = dynamic(() => import('@/components/kitchen/ViewIngredients'));
const Recipe = dynamic(() => import('@/components/kitchen/Recipe'));

const Kitchen = () => {
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [breakfasts, setBreakfasts] = useState([]);
  const [category, setCategory] = useState('');
  const [foodIndex, setFoodIndex] = useState(null);
  const [foods, setFoods] = useState([]);
  const [items, setItems] = useState([]);
  const [itemSearch, setItemSearch] = useState('');

  const { data: session } = useSession();

  const getHeaders = () => {
    let token = session?.appToken || session?.accessToken || null;
    if (!token && typeof window !== 'undefined') {
      token = localStorage.getItem('token');
    }
    return { Authorization: `Bearer ${token}` };
  };

  const fetchData = async () => {
    setLoading(true);
    const headers = getHeaders();
    try {
      const [foodsRes, itemsRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/foods`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/kitchen-items`, { headers }),
      ]);
      const foodsData = await foodsRes.json();
      const itemsData = await itemsRes.json();
      setBreakfasts(foodsData.filter(item => item.category === 'Breakfast'));
      setFoods(foodsData.filter(item => item.category === 'Food'));
      setItems(itemsData);
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setLoading(false), 200);
    }
  };

  useEffect(() => {
    if (session !== undefined) fetchData();
  }, [session]);

  const filteredItems = items.filter(item =>
    (item.itemName || item.name || '').toLowerCase().includes(itemSearch.toLowerCase())
  );

  const availableItems = filteredItems.filter(i => i.availability);
  const unavailableItems = filteredItems.filter(i => !i.availability);

  const toggleItem = async (item) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/kitchen-item/${item._id}/toggle`, {
      method: 'PATCH',
      headers: getHeaders(),
    });
    if (!res.ok) return;
    const updated = await res.json();
    setItems(prev => prev.map(i => i._id === updated._id ? updated : i));
  };

  if (loading) return <KitchenSkeleton />;

  const component = (() => {
    switch (popup) {
      case 'ViewIngredients': return <ViewIngredients setPopup={setPopup} items={items} breakfast={breakfasts[foodIndex]} food={foods[foodIndex]} category={category} />;
      case 'Recipe': return <Recipe setPopup={setPopup} recipe={breakfasts[foodIndex].recipe} />;
      case 'EditFood': return <EditFood setPopup={setPopup} setToastMsg={setToastMsg} category={category} breakfasts={breakfasts} foods={foods} foodIndex={foodIndex} getHeaders={getHeaders} />;
      case 'addFood': return <AddFood setPopup={setPopup} setToastMsg={setToastMsg} category={category} getHeaders={getHeaders} onSuccess={fetchData} />;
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
          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all hover:opacity-90 shadow-xs flex items-center gap-1.5"
          style={{ background: 'var(--text)', color: 'var(--bg)' }}
          onClick={() => { setPopup('addFood'); setCategory(cat); }}
        >
          <Plus size={14} />
          <span>Add</span>
        </button>
        {component}
      </div>
      {list.length ? (
        <ul className="border-t pt-2 space-y-1" style={{ borderColor: 'var(--border)' }}>
          {list.map((item, index) => (
            <li key={index} className="flex justify-between items-center px-3 py-2 rounded-lg transition-colors"
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-muted)'}
              onMouseLeave={e => e.currentTarget.style.background = ''}
            >
              <p className="font-medium text-sm">{index + 1}. {item.foodName}</p>
              <div className="flex gap-4">
                <button
                  className="text-xs font-semibold hover:opacity-75 cursor-pointer underline"
                  style={{ color: 'var(--text)' }}
                  onClick={() => { setPopup('ViewIngredients'); setFoodIndex(index); setCategory(cat); }}
                >Ingredients</button>
                {cat === 'Breakfast' && (
                  <button
                    className="text-xs font-semibold hover:opacity-75 cursor-pointer underline"
                    style={{ color: 'var(--text-muted)' }}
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
    <div className="">
      <PageHeader title="My Kitchen" />

      <div className="p-6">
        {/* Kitchen Items */}
        <div className={cardCls} style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex justify-between items-center mb-4 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h3 className="text-lg font-semibold">Kitchen Items</h3>
            <button
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all hover:opacity-90 shadow-xs flex items-center gap-1.5"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
              onClick={() => { setPopup('addFood'); setCategory('Item'); }}
            >
              <Plus size={14} />
              <span>Add Item</span>
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-5 max-w-sm">
            <Search className="absolute left-3 top-2.5 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search items..."
              className="w-full border rounded-lg pl-9 pr-3 py-2 text-sm outline-none transition-all focus:ring-1 focus:ring-neutral-400"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)', color: 'var(--text)' }}
              value={itemSearch}
              onChange={e => setItemSearch(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Available */}
            <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: 'var(--text)' }}>
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span>Available ({availableItems.length})</span>
              </h4>
              {availableItems.length ? (
                <ul className="flex flex-wrap gap-2">
                  {availableItems.map(item => (
                    <li
                      key={item._id}
                      onClick={() => toggleItem(item)}
                      title="Click to mark unavailable"
                      className="rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer transition-all"
                      style={{ background: 'var(--surface-muted)', color: 'var(--text)', border: '1px solid var(--border)' }}
                      onMouseEnter={e => { e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.textDecoration = 'line-through'; }}
                      onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      {item.itemName || item.name}
                    </li>
                  ))}
                </ul>
              ) : <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No available items</p>}
            </div>

            {/* Unavailable */}
            <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                <XCircle size={16} className="text-rose-400" />
                <span>Unavailable ({unavailableItems.length})</span>
              </h4>
              {unavailableItems.length ? (
                <ul className="flex flex-wrap gap-2">
                  {unavailableItems.map(item => (
                    <li
                      key={item._id}
                      onClick={() => toggleItem(item)}
                      title="Click to mark available"
                      className="rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer transition-all"
                      style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)', border: '1px solid var(--border)', textDecoration: 'line-through' }}
                      onMouseEnter={e => { e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.textDecoration = 'none'; e.currentTarget.style.borderColor = 'var(--text-muted)'; }}
                      onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.textDecoration = 'line-through'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                    >
                      {item.itemName || item.name}
                    </li>
                  ))}
                </ul>
              ) : <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No unavailable items</p>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 mt-6">
          <FoodSection title="Breakfast" list={breakfasts} cat="Breakfast" />
          <FoodSection title="Food & Meals" list={foods} cat="Food" />
        </div>
      </div>

      {popup === 'Toast' && <Toast setPopup={setPopup} toastMsg={toastMsg} />}
    </div>
  );
};

export default Kitchen;
