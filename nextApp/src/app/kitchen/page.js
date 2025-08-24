'use client';
import { useEffect, useState } from 'react';
import AddBreakfast from '@/components/AddBreakfast';
import EditBreakfast from '@/components/EditBreakfast';
import AddFood from '@/components/AddFood';
import Toast from '@/components/Toast';
import ViewIngredients from '@/components/ViewIngredients';

const Kitchen = () => {
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState("");
  const [toastMsg, setToastMsg] = useState("Toast message!")

  const [breakfasts, setBreakfasts] = useState([]);
  const [ingredientsIndex, setIngredientsIndex] = useState(null);
  const [ingredientsOf, setIngredientsOf] = useState("");

  const [foods, setFoods] = useState([]);
  console.log(foods.length)

  useEffect(() => {
    const fetchData = async () => {
      await fetch("http://localhost:4000/breakfasts")
        .then(async res => {
          const data = await res.json();
          setBreakfasts(data);
        })
        .catch(err => console.log(err))

      await fetch("http://localhost:4000/foods")
        .then(async res => {
          const data = await res.json();
          setFoods(data);
        })
        .catch(err => console.log(err))
        .finally(() => setTimeout(() => setLoading(false), 200))
    }
    fetchData();
  }, [])

  const paymentHistory = [
    { id: 1, user: 'Sarah Johnson', amount: '₹450', method: 'UPI', status: 'Completed', date: '2024-01-15' },
    { id: 2, user: 'John Doe', amount: '₹320', method: 'Card', status: 'Completed', date: '2024-01-15' },
    { id: 3, user: 'Emma Davis', amount: '₹280', method: 'Wallet', status: 'Failed', date: '2024-01-14' },
  ];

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
  // if (popup == "Breakfast") {
  //   component = <AddBreakfast setPopup={setPopup} setToastMsg={setToastMsg} />
  // } else if (popup == "EditBreakfast") {
  //   component = <EditBreakfast setPopup={setPopup} setToastMsg={setToastMsg} breakfasts={breakfasts} ingredientsIndex={ingredientsIndex} />
  // } else if (popup == "Food") {
  //   component = <AddFood setPopup={setPopup} setToastMsg={setToastMsg} />
  // } else if (popup == "Toast") {
  //   component = <Toast setPopup={setPopup} toastMsg={toastMsg} />
  // } else if (popup == "ViewIngredients") {
  //   component = <ViewIngredients setPopup={setPopup} breakfasts={breakfasts} ingredientsIndex={ingredientsIndex} />
  // }

  switch (popup) {
    case "Breakfast":
      component = <AddBreakfast setPopup={setPopup} setToastMsg={setToastMsg} />
      break;
    case "ViewIngredients":
      component = <ViewIngredients setPopup={setPopup} breakfasts={breakfasts} foods={foods} ingredientsIndex={ingredientsIndex} ingredientsOf={ingredientsOf} />
      break;
    case "EditBreakfast":
      component = <EditBreakfast setPopup={setPopup} setToastMsg={setToastMsg} breakfasts={breakfasts} ingredientsIndex={ingredientsIndex} />
      break;
    case "Food":
      component = <AddFood setPopup={setPopup} setToastMsg={setToastMsg} />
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Total Earnings</h3>
          <p className="text-2xl font-bold text-gray-900">₹1,24,560</p>
          <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
            <div className="bg-green-600 h-1 rounded-full w-3/4"></div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Today&apos;s Earnings</h3>
          <p className="text-2xl font-bold text-gray-900">₹8,450</p>
          <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
            <div className="bg-blue-600 h-1 rounded-full w-1/2"></div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Pending Payouts</h3>
          <p className="text-2xl font-bold text-orange-600">23</p>
          <p className="text-sm text-gray-600">₹45,230 total</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Failed Payments</h3>
          <p className="text-2xl font-bold text-red-600">5</p>
          <p className="text-sm text-gray-600">₹2,340 total</p>
        </div>
      </div>

      <div className="flex gap-6">

        {/* Breakfast section */}
        <div className='w-full h-fit p-6 rounded-lg shadow'>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Breakfast 🍳</h3>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer"
              onClick={() => setPopup("Breakfast")}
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
                  className="flex justify-between items-center px-5 py-1 rounded-lg hover:bg-gray-100"
                >
                  <p className="font-medium text-gray-900">{index + 1}. {breakfast.breakfastName}</p>
                  <div className='flex gap-5'>
                    <button
                      className="py-1.5 cursor-pointer hover:underline rounded-lg text-purple-600"
                      onClick={() => {
                        setPopup("ViewIngredients");
                        setIngredientsIndex(index);
                        setIngredientsOf("breakfast");
                      }}
                    >
                      Ingredients
                    </button>
                    <button className="py-1.5 cursor-pointer hover:underline rounded-lg text-orange-600">Recipe</button>
                  </div>
                </li>
              ))}
            </ul> :
            <p className="flex justify-center h-64 items-center px-5 py-3 rounded-lg hover:bg-gray-100">No data Found</p>
          }
        </div>

        {/* Food section */}
        <div className='w-full h-fit p-6 rounded-lg shadow'>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Food 🥞</h3>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer"
              onClick={() => setPopup("Food")}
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
                        setIngredientsIndex(index);
                        setIngredientsOf("food");
                      }}
                    >
                      Ingredients
                    </button>
                    <button className="px-3 py-1.5 cursor-pointer rounded-lg text-orange-600">Recipe</button>
                  </div>
                </li>
              ))}
            </ul> :
            <p className="flex justify-center h-64 items-center px-5 py-3 rounded-lg hover:bg-gray-100">No data Found</p>
          }
        </div>
      </div>
    </div>
  );
};

export default Kitchen;