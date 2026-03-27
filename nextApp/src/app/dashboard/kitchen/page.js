'use client';
import { useEffect, useState } from 'react';
import EditFood from '@/components/EditFood';
import AddFood from '@/components/AddFood';
import Toast from '@/components/Toast';
import ViewIngredients from '@/components/ViewIngredients';
import Recipe from '@/components/Recipe';

const Kitchen = () => {
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState("");
  const [toastMsg, setToastMsg] = useState("Toast message!")

  const [breakfasts, setBreakfasts] = useState([]);
  const [category, setCategory] = useState("");
  const [foodIndex, setFoodIndex] = useState(null);
  const [ingredientsOf, setIngredientsOf] = useState("");

  const [foods, setFoods] = useState([]);
  const [items, setItems] = useState([]);
  const [availability, setAvailability] = useState({
    all: true,
    available: false,
    unavailable: false
  });
  const [AllItems, setAllItems] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/foods`)
        .then(async (res) => {
          const data = await res.json();
          const breakfasts = data.filter(item => item.category === "Breakfast");
          const foods = data.filter(item => item.category === "Food");
          setBreakfasts(breakfasts)
          setFoods(foods);
        })
        .catch(err => console.log(err))
      // .finally(() => setTimeout(() => setLoading(false), 200))

      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/kitchen-items`)
        .then(async (res) => {
          const data = await res.json();
          setAllItems(data);
          setItems(data)
        })
        .catch(err => console.log(err))
        .finally(() => setTimeout(() => setLoading(false), 200))
    }
    fetchData();
  }, [])

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  let component;
  switch (popup) {
    case "ViewIngredients":
      component = <ViewIngredients setPopup={setPopup} items={items} breakfast={breakfasts[foodIndex]} food={foods[foodIndex]} category={category} />
      break;
    case "Recipe":
      component = <Recipe setPopup={setPopup} recipe={breakfasts[foodIndex].recipe} />
      break
    case "EditFood":
      component = <EditFood setPopup={setPopup} setToastMsg={setToastMsg} category={category} breakfasts={breakfasts} foods={foods} foodIndex={foodIndex} />
      break;
    case "addFood":
      component = <AddFood setPopup={setPopup} setToastMsg={setToastMsg} category={category} />
      break;
    case "Toast":
      component = <Toast setPopup={setPopup} toastMsg={toastMsg} />
      break;
    default:
      component = null;
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Kitchen</h1>
      <div className="flex gap-6">
        {/* Breakfast section */}
        <div className='w-full h-fit p-6 border border-gray-200 rounded-lg shadow-xl'>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Breakfast 🍳</h3>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer"
              onClick={() => {
                setPopup("addFood");
                setCategory("Breakfast");
              }}
            >
              Add Breakfast
            </button>
            {component}
          </div>
          {breakfasts.length != 0 ?
            <ul className="border-t-2 border-gray-400/60 py-2">
              {breakfasts.map((breakfast, index) => (
                <li
                  key={index}
                  className="flex justify-between gap-3 items-center px-5 py-1 rounded-lg hover:bg-gray-100"
                >
                  <p className="whitespace-nowrap font-medium text-gray-900">{index + 1}. {breakfast.foodName}</p>
                  <div className='flex gap-5'>
                    <button
                      className="py-1.5 cursor-pointer hover:underline rounded-lg text-purple-600"
                      onClick={() => {
                        setPopup("ViewIngredients");
                        setFoodIndex(index);
                        setIngredientsOf("breakfast");
                        setCategory("Breakfast");
                      }}
                    >
                      Ingredients
                    </button>
                    <button
                      className="py-1.5 cursor-pointer hover:underline rounded-lg text-orange-600"
                      onClick={() => {
                        setPopup("Recipe")
                        setFoodIndex(index);
                      }}
                    >Recipe</button>
                  </div>
                </li>
              ))}
            </ul> :
            <div className="flex justify-center h-64 items-center px-5 py-3 rounded-lg bg-gray-100">No data Found</div>
          }
        </div>

        {/* Food section */}
        <div className='w-full h-fit p-6 border border-gray-200 rounded-lg shadow-xl'>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Food 🥞</h3>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer"
              onClick={() => {
                setPopup("addFood");
                setCategory("Food");
              }}
            >
              Add Food
            </button>
            {component}
          </div>
          {breakfasts.length != 0 ?
            <ul className="border-t-2 border-gray-400/60 py-2">
              {foods.map((food, index) => (
                <li
                  key={index}
                  className="flex justify-between items-center px-5 py-3 rounded-lg hover:bg-gray-100"
                >
                  <p className="whitespace-nowrap font-medium text-gray-900">{index + 1}. {food.foodName}</p>
                  <div className='flex gap-3'>
                    <button
                      className="px-3 py-1.5 cursor-pointer rounded-lg text-purple-600"
                      onClick={() => {
                        setPopup("ViewIngredients");
                        setFoodIndex(index);
                        setIngredientsOf("food");
                        setCategory("Food");
                      }}
                    >
                      Ingredients
                    </button>
                    <button
                      className="py-1.5 cursor-pointer hover:underline rounded-lg text-orange-600"
                      onClick={() => {
                        setPopup("Recipe")
                        setFoodIndex(index)
                      }}
                    >Recipe</button>
                  </div>
                </li>
              ))}
            </ul> :
            <div className="flex justify-center h-64 items-center px-5 py-3 rounded-lg bg-gray-100">No data Found</div>
          }
        </div>
      </div>

      {/* Kitchen items section */}
      <div className='w-full h-fit p-6 border border-gray-200 rounded-lg shadow-xl mt-5'>
        <div className="flex justify-between items-center mb-4 border-b-2 border-gray-400/60 pb-4">
          <h3 className="text-lg font-semibold">Items</h3>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer"
            onClick={() => {
              setPopup("addFood");
              setCategory("Breakfast");
            }}
          >
            Add Item
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 border-1 border-gray-200 rounded-lg shadow-md mb-6">
          <div className="flex gap-5 items-center">
            <button className="px-6 py-2">
              Filters
            </button>
            <input type="text" placeholder="Search by name" className="border border-gray-400 rounded-lg px-3 py-2" />
            <label className='flex items-center gap-2'>
              <input
                className="w-5 h-5"
                type="checkbox"
                checked={availability.all}
                onChange={() => {
                  setAvailability({ all: true, available: false, unavailable: false })
                  setItems(AllItems);
                }}
              />
              All
            </label>
            <label className='flex items-center gap-2'>
              <input
                className="w-5 h-5"
                type="checkbox"
                checked={availability.available}
                onChange={() => {
                  setAvailability({ all: false, available: true, unavailable: false })
                  setItems(AllItems.filter(item => item.availability === true))
                }}
              />
              Available
            </label>
            <label className='flex items-center gap-2'>
              <input
                className="w-5 h-5"
                type="checkbox"
                checked={availability.unavailable}
                onChange={() => {
                  setAvailability({ all: false, available: false, unavailable: true })
                  setItems(AllItems.filter(item => item.availability === false))
                }}
              />
              Unavailable
            </label>
          </div>
        </div>

        {items.length != 0 ?
          <ul className='flex flex-col flex-wrap gap-3 h-132'>
            {items.map((item, index) => (
              <li className={`bg-gray-200 rounded px-5 py-3 font-medium ${item.availability == true ? "text-green-600" : "text-red-600"}`} key={index}>{item.name}</li>
            ))}
          </ul> :
          <div className="flex justify-center h-64 items-center px-5 py-3 rounded-lg bg-gray-100">No data Found</div>
        }
      </div>
    </div>
  );
};

export default Kitchen;






