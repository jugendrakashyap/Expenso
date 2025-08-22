'use client';
import { useEffect, useState } from 'react';
import AddBreakfast from '@/components/AddBreakfast';
import AddFood from '@/components/AddFood';
import Toast from '@/components/Toast';

const Kitchen = () => {
  const [popup, setPopup] = useState("");
  const [toastMsg, setToastMsg] = useState("Toast message!")

  const [breakfasts, setBreakfasts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [ingredientsIndex, setIngredientsIndex] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      await fetch("http://localhost:4000/breakfast")
        .then(async res => {
          const data = await res.json();
          setBreakfasts(data);
        })
        .catch(err => console.log(err))
    }
    fetchData();
  }, [])

  const paymentHistory = [
    { id: 1, user: 'Sarah Johnson', amount: '₹450', method: 'UPI', status: 'Completed', date: '2024-01-15' },
    { id: 2, user: 'John Doe', amount: '₹320', method: 'Card', status: 'Completed', date: '2024-01-15' },
    { id: 3, user: 'Emma Davis', amount: '₹280', method: 'Wallet', status: 'Failed', date: '2024-01-14' },
  ];

  let component;
  if (popup == "Breakfast") {
    component = <AddBreakfast setPopup={setPopup} setToastMsg={setToastMsg} />
  } else if (popup == "Food") {
    component = <AddFood setPopup={setPopup} />
  } else if (popup == "Toast") {
    component = <Toast setPopup={setPopup} toastMsg={toastMsg} />
  }

  const showIngredients = (index) => {
    if (ingredientsIndex === index) {
      setIngredientsIndex(null);
      setIngredients([]);
    } else {
      setIngredientsIndex(index);
      setIngredients(breakfasts[index].ingredients);
    }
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
        <div className='w-full p-6 rounded-lg shadow'>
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
          <ul className="overflow-x-auto">
            {breakfasts.map((breakfast, index) => (
              <li
                key={index}
                className="flex justify-between px-5 py-3 rounded-lg hover:bg-gray-100 cursor-pointer"
                onClick={() => showIngredients(index)}
              >
                <p className="whitespace-nowrap font-medium text-gray-900">{index + 1}. {breakfast.breakfastName}</p>
                <p className="whitespace-nowrap font-medium text-gray-900">🔽</p>
              </li>
            ))}
            {ingredientsIndex !== null && (
              <li>
                <ul>
                  {ingredients.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex justify-between px-5 py-3 rounded-lg hover:bg-gray-100"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            )}
          </ul>
        </div>

        {/* Food section */}
        <div className='w-full p-6 rounded-lg shadow'>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Food 🥞</h3>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer"
              onClick={() => setPopup("Food")}
            >
              Add Food
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    <input type="checkbox" className="rounded" />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paymentHistory.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input type="checkbox" className="rounded" />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{payment.user}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs ${payment.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Kitchen;