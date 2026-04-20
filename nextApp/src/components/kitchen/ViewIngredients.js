import Image from 'next/image';

export default function ViewIngredients({ setPopup, breakfast, food, category, items }) {
  const availableItems = items
    .filter(item => item.availability)
    .map(item => item.name);

  const object = category === 'Breakfast' ? breakfast : food;

  return (
    <div className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/40">
      <div className="min-w-1/2 m-5 max-h-3/4 border-2 rounded-xl shadow-xl overflow-y-auto" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <h1 className="text-lg font-semibold text-blue-600">Ingredients</h1>
          <button
            className="w-9 h-9 border rounded-lg text-2xl cursor-pointer flex items-center justify-center hover:opacity-70"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setPopup('')}
          >×</button>
        </div>

        <div className="flex flex-col px-8 py-5 gap-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-6">
              <Image className="rounded-xl" src={object.imgUrl} width={180} height={180} alt="food" priority />
              <h2 className="text-orange-500 font-semibold text-xl">{object.foodName}</h2>
            </div>
            <button
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm cursor-pointer transition-colors"
              onClick={() => setPopup('EditFood')}
            >Edit</button>
          </div>

          <div className="flex flex-wrap flex-col border-t pt-4 max-h-64 gap-2" style={{ borderColor: 'var(--border)' }}>
            {object.ingredients.map((item, index) => (
              <span
                key={index}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${availableItems.includes(item) ? 'text-green-600' : 'text-red-500'}`}
                style={{ background: 'var(--surface-muted)' }}
              >
                {index + 1}. {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
