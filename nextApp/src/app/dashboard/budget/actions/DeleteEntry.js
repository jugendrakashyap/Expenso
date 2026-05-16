import axios from 'axios';

export default function DeleteEntry({ setPopup, id, setId, onSuccess, getHeaders }) {
  const deleteEntry = async () => {
    await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/delete`, { id }, getHeaders ? getHeaders() : {})
      .then(res => { setId(''); onSuccess(res.data.message); })
      .catch(err => { setId(''); onSuccess(err.message); });
  };

  return (
    <div className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/40">
      <div className="p-8 m-5 border-2 rounded-xl shadow-xl flex flex-col gap-8" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <p className="text-base font-semibold text-red-500">Are you sure you want to delete this entry?</p>
        <div className="flex justify-between gap-4">
          <button className="px-4 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 text-white text-sm cursor-pointer transition-colors" onClick={() => setPopup('View')}>Cancel</button>
          <button className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm cursor-pointer transition-colors" onClick={deleteEntry}>Delete</button>
        </div>
      </div>
    </div>
  );
}
